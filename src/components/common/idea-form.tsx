"use client";

import { useId } from "react";
import { useStartCheck } from "@/lib/use-start-check";
import { cn } from "@/lib/utils";
import { ArrowIcon, YarnIcon } from "./icons";

const EXAMPLE = "an app that splits bills";

export function IdeaForm({
  id,
  typed,
  autoFocus,
  note = "Open to a few testers for now. You'll need your own AI key, and Gemini and Groq have free ones.",
  className,
}: {
  id?: string;
  typed?: string;
  autoFocus?: boolean;
  note?: string;
  className?: string;
}) {
  const { result, submit, isPending } = useStartCheck();
  const inputId = useId();
  const noteId = useId();

  return (
    <form id={id} action={submit} className={cn("w-full text-ink", className)}>
      <div className="flex items-stretch border-2 border-ink bg-sheet shadow-[-5px_5px_0_0_var(--ink)] focus-within:bg-cream">
        <label
          htmlFor={inputId}
          className="flex shrink-0 items-center pl-5 text-pencil max-sm:hidden"
        >
          I want to build
        </label>
        <input
          id={inputId}
          name="idea"
          type="text"
          maxLength={400}
          autoComplete="off"
          defaultValue={result.typed?.idea ?? typed}
          autoFocus={autoFocus}
          placeholder={EXAMPLE}
          aria-label="I want to build"
          aria-describedby={noteId}
          className="h-16 min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-pencil/70 sm:pl-2 sm:text-lg"
        />
        <button
          type="submit"
          disabled={isPending}
          className="flex shrink-0 items-center gap-2 bg-ink px-4 font-medium text-sheet transition-colors hover:bg-graphite disabled:opacity-70 sm:px-7"
        >
          Check it
          {isPending ? <YarnIcon /> : <ArrowIcon className="max-sm:hidden" />}
        </button>
      </div>
      <p
        id={noteId}
        role={result.error ? "alert" : undefined}
        className={cn(
          "mt-5 text-center text-[15px]",
          result.error &&
            "mx-auto w-fit border-2 border-ink bg-claw-pale px-3 py-1.5",
        )}
      >
        {result.error ?? note}
      </p>
    </form>
  );
}
