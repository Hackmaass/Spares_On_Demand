import { existsSync } from "node:fs";
import path from "node:path";
import { DRAWINGS_ON } from "@/lib/flags";
import { figures } from ".";

const files = new Set(figures.flatMap((f) => f.drawings.map((d) => d.file)));

/** Allow-list: the only file names the drawing route will read. */
export const isDrawing = (file: string) => files.has(file);
export const drawingsEnabled = () => DRAWINGS_ON;
export const drawingUrl = (file: string) =>
  drawingsEnabled() && existsSync(path.join(process.cwd(), "private", "diagrams", file)) ? `/api/drawings/${file}` : null;
