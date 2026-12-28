"use client";

import { useState } from "react";
import { appButton } from "@/components/common/app-button";
import { ArrowIcon, YarnIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import type { Allowance } from "@/lib/allowance";
import { useStartCheck } from "@/lib/use-start-check";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "an app that splits a restaurant bill from a photo",
  "a site that finds me a badminton partner nearby",
  "a tool that turns voice notes into invoices",
];

export function Composer({
  typed,
  allowance,
  signedIn,
}: {
  typed: string;
  allowance: Allowance;
  signedIn: boolean;
}) {
  const { result, submit, isPending } = useStartCheck();
  const [idea, setIdea] = useState(typed);
  const isUsedUp = allowance.left === 0;

  function sendOnEnter(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    const isSend = event.key === "Enter" && !event.shiftKey;
    if (!isSend || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <div className="flex w-full flex-col items-center">
      <form
        action={submit}
        className="w-full max-w-170 rounded-lg border border-line bg-box shadow-xl transition-colors duration-300 focus-within:border-whisper"
      >
        <textarea
          name="idea"
          value={idea}
          onChange={(event) => setIdea(event.target.value)}
          onKeyDown={sendOnEnter}
          rows={2}
          maxLength={400}
          autoFocus
          aria-label="What do you want to build?"
          placeholder="An app that... or just a name, like granola.ai"
          className="block field-sizing-content max-h-52 min-h-19 w-full resize-none bg-transparent px-4 pt-4 text-[17px] leading-snug outline-none placeholder:text-whisper/70"
        />
        <div className="flex items-end justify-between gap-4 p-2.5 pl-4">
          <p
            role={result.error ? "alert" : undefined}
            className={cn(
              "pb-1.5 text-[13px]",
              result.error || isUsedUp ? "text-words" : "text-whisper",
            )}
          >
            {result.error ??
              (signedIn ? (
                <Link
                  href="/account"
                  className="underline-offset-4 hover:underline"
                >
                  {allowance.note}
                </Link>
              ) : (
                allowance.note
              ))}
          </p>
          <button
            type="submit"
            disabled={isPending || isUsedUp || idea.trim() === ""}
            aria-label="Check it"
            className={appButton({ tone: "spark", size: "square" })}
          >
            {isPending ? <YarnIcon /> : <ArrowIcon className="-rotate-90" />}
          </button>
        </div>
      </form>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {EXAMPLES.map((example) => (
          <li key={example}>
            <button
              type="button"
              onClick={() => setIdea(example)}
              className="rounded-md border border-line bg-page/90 px-3 py-1.5 text-[13px] text-whisper transition-colors hover:bg-box hover:text-words"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
