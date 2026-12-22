"use client";

import { useEffect, useRef, useState } from "react";

/** The cart count in the header. It nudges when the count goes up (something was added), never on a plain page load. */
export function CartCount({ count }: { count: number }) {
  const previous = useRef(count);
  const [bumps, setBumps] = useState(0);
  useEffect(() => {
    if (count > previous.current) setBumps((n) => n + 1);
    previous.current = count;
  }, [count]);
  if (count <= 0) return null;
  // a new key restarts the one-shot animation
  return <span key={bumps} className={`absolute -top-2.5 -right-2.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-bold text-white${bumps ? " cart-bump" : ""}`}>{count}</span>;
}
