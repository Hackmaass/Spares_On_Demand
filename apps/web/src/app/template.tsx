"use client";

import { useEffect } from "react";

// A template remounts on every navigation. The first mount is the page load itself (the boot screen covers it, and a fade there would only
// delay the first paint), so only later mounts, which are client-side page changes, fade in.
let navigated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const fade = navigated;
  useEffect(() => { navigated = true; }, []);
  return <div className={fade ? "page-fade" : undefined}>{children}</div>;
}
