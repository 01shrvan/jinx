"use client";

import { parseAsBoolean, useQueryState } from "nuqs";

export function useOpen(name: string) {
  return useQueryState(name, parseAsBoolean.withDefault(false));
}
