// Rider's view of the bike (docs/03 §3B) over the books' section titles. First rule that matches wins.
// A section no rule matches fails a test: there is no "Other" bucket to hide a mistake in.
export const CATEGORIES = [
  { id: "engine", name: "Engine" },
  { id: "clutch-gearbox", name: "Clutch & gearbox" },
  { id: "brakes", name: "Brakes" },
  { id: "electrical", name: "Electricals & lights" },
  { id: "fuel-air", name: "Fuel & air" },
  { id: "tank", name: "Fuel tank" },
  { id: "exhaust", name: "Exhaust" },
  { id: "wheels", name: "Wheels, tyres & chain" },
  { id: "suspension", name: "Suspension & steering" },
  { id: "controls", name: "Handlebar, cables & footrests" },
  { id: "body", name: "Frame, body & seat" },
  { id: "accessories", name: "Accessories, tools & kits" },
  { id: "performance-accessories", name: "Performance accessories" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

const RULES: [RegExp, CategoryId][] = [
  [/accessor|essentials|tool kit|^kits$|service kit|after market|publication|wall chart|general kits/, "accessories"],
  [/cam ?chain|cam drive|chain tensioner|decompressor|rocker|timing (gears|cover)/, "engine"],
  [/starter (clutch|drive)|e ?- ?start/, "electrical"],
  [/brak|caliper|master cyl|\babs\b|anti.?lock|\bm\/c\b/, "brakes"],
  [/fuel tank/, "tank"],
  [/exhaust|silencer/, "exhaust"],
  [/steering|suspension|fork|shock|swing ?arm|link assembly|bottom tube|main spring/, "suspension"],
  [/ignition|\btci\b|magneto|alternator|distributor/, "electrical"],
  [/air filter|carburet|throttle|induction|evap|emission|fuel injection|resonator|pulse air|efi comp/, "fuel-air"],
  [/wheel|tyre|spoke|\bhub\b|rear chain|sprocket/, "wheels"],
  [/clutch|transmission|gear|kick|star index|chaincase|end cover/, "clutch-gearbox"],
  [/engine|crank|cylinder|piston|valve|balancer|lubric|\boil\b|cooling|drain plug|damper pad|^covers?\b/, "engine"],
  [/electric|lamp|light|trafficator|speedo|ammeter|instrument|indicator|harness|wiring|switch|horn|battery|common key|lock|sensor/, "electrical"],
  [/handle ?bar|control|foot|cables?\b/, "controls"],
  [/frame|mudguard|seat|stand|panel|bodywork|side decor|saree|tool box|utility box|vehicle identification|info|bracket|windscreen/, "body"],
  // last, so it only catches engine service kits nothing above names ("Screws Kit - Cover LH")
  [/gasket|cover (lh|rh)\b/, "engine"],
];

export function categoryOfSection(title: string): CategoryId | undefined {
  const t = title.toLowerCase();
  return RULES.find(([re]) => re.test(t))?.[1];
}
