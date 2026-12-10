import { readFile } from "node:fs/promises";
import { drawingPath, drawingsEnabled, isDrawing } from "@/server/catalog/drawings";

// The drawings are Royal Enfield's: shown by the owner's decision, with an off switch (docs/decisions/003).
export async function GET(_request: Request, { params }: { params: Promise<{ configId: string; file: string }> }) {
  const { configId, file } = await params;
  if (!drawingsEnabled() || !isDrawing(configId, file)) return new Response("Not found", { status: 404 });
  const bytes = await readFile(drawingPath(configId, file));
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=3600" } });
}
