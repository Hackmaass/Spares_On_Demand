"use client";

import { useEffect, useState } from "react";

// The first mount is the page load itself (the boot screen covers it, and a fade there would only delay the first paint),
// so only what mounts later, on a page change inside the site, comes in with motion.
let navigated = false;

/** `list`: a list swapped in place by its query (?g=, ?all=). The template does not remount for those, so the caller keys this. */
export function PageEnter({ children, list = false }: { children: React.ReactNode; list?: boolean }) {
  const [enter] = useState(() => navigated);
  useEffect(() => { navigated = true; }, []);
  return <div className={enter ? (list ? "list-fade" : "page-fade") : undefined}>{children}</div>;
}
