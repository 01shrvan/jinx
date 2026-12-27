import { LocalModel } from "./local";
import type { Model } from "./types";

export * from "./types";

export function createModel(): Model {
  if (process.env.NODE_ENV === "production") {
    throw new Error("No model is set up for production");
  }
  return new LocalModel();
}
