import { afterEach, describe, expect, it, vi } from "vitest";
import { customerConfirmation, newOrderAlert, sendEmail } from ".";

const lines = [
  { partNo: "575139/F", name: "Filter comp, engine oil", qty: 2, fit: "FITS" as const },
  { partNo: "148719", name: "Fuel tank, painted", qty: 1, fit: "NO" as const },
  { partNo: "X1", name: "Bolt", qty: 4, fit: "NOBIKE" as const },
];
const order = { number: "SOD-AB23CD", bike: "Meteor 350 · Stellar", lines, link: "https://x.test/admin/orders/abc" };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("messages", () => {
  it("tells the client what came in, with the link, each part and any that do not fit", () => {
    const m = newOrderAlert(order);
    expect(m.subject).toBe("New order SOD-AB23CD: 3 parts");
    expect(m.text).toContain(order.link);
    for (const l of lines) expect(m.text).toContain(l.partNo);
    expect(m.text).toContain("2 × Filter comp, engine oil");
    expect(m.text).toMatch(/does not fit/i);
    expect(m.text).toContain("Meteor 350");
  });
  it("says 1 part, not 1 parts", () => {
    expect(newOrderAlert({ ...order, lines: lines.slice(0, 1) }).subject).toBe("New order SOD-AB23CD: 1 part");
  });
  it("thanks the customer and points to the order without prices or promises", () => {
    const m = customerConfirmation({ number: "SOD-AB23CD", link: "https://x.test/account/orders/abc" });
    expect(m.subject).toContain("SOD-AB23CD");
    expect(m.text).toContain("https://x.test/account/orders/abc");
    expect(m.text).not.toContain("₹");
  });
});

describe("sendEmail", () => {
  const msg = { to: ["a@x.com"], subject: "s", text: "t" };
  it("does nothing, and says so, without a key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendEmail(msg)).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("does nothing when there is nobody to send to", async () => {
    vi.stubEnv("RESEND_API_KEY", "k");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendEmail({ ...msg, to: [] })).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("posts to Resend with the key and returns true on success", async () => {
    vi.stubEnv("RESEND_API_KEY", "key123");
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendEmail(msg)).toBe(true);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer key123");
    expect(JSON.parse(init.body)).toMatchObject({ to: ["a@x.com"], subject: "s", text: "t" });
  });
  it("returns false, never throws, when the network fails or Resend refuses", async () => {
    vi.stubEnv("RESEND_API_KEY", "k");
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await sendEmail(msg)).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    expect(await sendEmail(msg)).toBe(false);
    // only the status is logged: no address, no text
    expect(quiet.mock.calls.flat().join(" ")).not.toContain("a@x.com");
    quiet.mockRestore();
  });
});
