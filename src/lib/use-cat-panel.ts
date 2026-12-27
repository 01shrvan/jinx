"use client";

import { parseAsBoolean, useQueryStates } from "nuqs";

const PANELS = ["ideas", "themes", "account"] as const;
export type PanelName = (typeof PANELS)[number];

export function useCatPanel() {
  const [open, setOpen] = useQueryStates({
    ideas: parseAsBoolean,
    themes: parseAsBoolean,
    account: parseAsBoolean,
  });
  const panel = PANELS.find((name) => open[name]) ?? null;

  function setPanel(next: PanelName | null) {
    void setOpen({
      ideas: next === "ideas" || null,
      themes: next === "themes" || null,
      account: next === "account" || null,
    });
  }

  return { panel, setPanel };
}
