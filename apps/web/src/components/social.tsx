import { s } from "@/lib/strings";

// lucide-react no longer ships brand marks. These are drawn to match its icons: 24px grid, 2px round stroke, plain glyph with no brand colour.
const NETWORKS = [
  {
    name: "Instagram",
    href: s.footer.instagramHref,
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    name: "Facebook",
    href: s.footer.facebookHref,
    icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
];

/** Footer block on the ink-black bar: the heading in the footer's own voice, then one square per network. */
export function SocialLinks() {
  return (
    <div>
      <p className="mb-2 text-base font-extrabold text-white [font-stretch:108%]">{s.footer.connect}</p>
      <ul className="flex gap-3">
        {NETWORKS.map((n) => (
          <li key={n.name}>
            <a
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.footer.on(n.name)}
              className="grid size-12 place-items-center rounded-card border border-white/40 text-white hover:border-accent hover:bg-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-6">
                {n.icon}
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
