import { existsSync } from "node:fs";
import path from "node:path";
import { DRAWINGS_ON } from "@/lib/flags";
import { configById } from "../bike/registry";
import { figuresFor } from ".";

export const drawingsEnabled = () => DRAWINGS_ON;
/** Allow-list: the only files the drawing route will read are ones a book names. */
export const isDrawing = (configId: string, file: string) => figuresFor(configId).some((f) => f.drawings.some((d) => d.file === file));
export const drawingPath = (configId: string, file: string) => path.join(process.cwd(), "private", "diagrams", configById(configId)?.drawings ?? configId, file);
export const drawingUrl = (configId: string, file: string) =>
  drawingsEnabled() && existsSync(drawingPath(configId, file)) ? `/api/drawings/${configId}/${file}` : null;
