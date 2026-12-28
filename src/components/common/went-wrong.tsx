"use client";

import { useEffect } from "react";
import { SittingCat } from "./cat";
import { offsetButton } from "./offset-button";
import { PageShell } from "./page-shell";

export type WentWrongProps = { error: unknown; retry: () => void };

export function WentWrong({ error, retry }: WentWrongProps) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="min-h-dvh bg-sheet text-ink">
      <PageShell
        title="That fell over"
        text="Something broke on our side, not yours. Trying again often fixes it."
      >
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8 border-b-2 border-ink">
          <div className="mb-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={retry}
              className={offsetButton({ tone: "dark" })}
            >
              Try again
            </button>
            <a href="/" className={offsetButton()}>
              Go to the start
            </a>
          </div>
          <SittingCat mood="asleep" className="h-56" />
        </div>
      </PageShell>
    </div>
  );
}
