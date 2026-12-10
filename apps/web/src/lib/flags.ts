/** Drawings show everywhere (docs/decisions/003). NEXT_PUBLIC_DRAWINGS=off and a redeploy takes them down. */
export const DRAWINGS_ON = process.env.NEXT_PUBLIC_DRAWINGS !== "off";
