import { s } from "@/lib/strings";

// Lets the client add the orders page to a phone's home screen so it opens like an app. Holds nothing private.
export const GET = () =>
  Response.json(
    {
      name: s.admin.app,
      short_name: "Orders",
      start_url: "/admin/orders",
      scope: "/admin/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#ffffff",
      icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
