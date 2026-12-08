import { readFile } from "node:fs/promises";
import path from "node:path";
import { drawingsEnabled, isDrawing } from "@/server/catalog/drawings";

// The drawings are Royal Enfield's and not cleared for publication (docs/07): local development only.
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!drawingsEnabled() || !isDrawing(file)) return new Response("Not found", { status: 404 });
  const bytes = await readFile(path.join(process.cwd(), "private", "diagrams", file));
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=3600" } });
}
