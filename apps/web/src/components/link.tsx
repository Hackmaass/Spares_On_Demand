import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * The site's link. next/link asks the server about every link that scrolls into view, which was two thirds of all requests,
 * and every page here depends on cookies, so the answers were almost empty. NavFeedback loads a page when the mouse rests on its link.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
