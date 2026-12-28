import { LocalModel } from "./local";
import { OpenModel, readSettings } from "./open";
import type { Model } from "./types";

export * from "./types";

export function createModel(): Model {
  const settings = readSettings();
  if (settings) return new OpenModel(settings);
  if (process.env.NODE_ENV === "production") {
    throw new Error("Set AI_URL and AI_MODEL to run checks");
  }
  return new LocalModel();
}
