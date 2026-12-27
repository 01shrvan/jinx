"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const REASONS = [
  {
    title: "Every idea you checked, in one place",
    text: "Sign in on any device and they are all there.",
  },
  {
    title: "It keeps looking after you leave",
    text: "Watch an idea and it is checked again every week.",
  },
  {
    title: "New rivals come to you",
    text: "If someone launches it later, you see them marked as new.",
  },
];
const SECONDS_EACH = 6;

export function Reasons() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setTimeout(
      () => setCurrent((current + 1) % REASONS.length),
      SECONDS_EACH * 1000,
    );
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <div>
      <div className="grid">
        {REASONS.map(({ title, text }, index) => (
          <div
            key={title}
            aria-hidden={index !== current}
            className={cn(
              "transition smooth [grid-area:1/1]",
              index === current
                ? "delay-150"
                : "pointer-events-none translate-y-2 opacity-0",
            )}
          >
            <h2 className="max-w-[18ch] font-poster text-4xl leading-[1.08] font-medium tracking-[-0.02em]">
              {title}
            </h2>
            <p className="mt-3 max-w-[38ch] text-lg leading-snug text-sheet/60">
              {text}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex gap-2">
        {REASONS.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={title}
            aria-current={index === current}
            className="py-2"
          >
            <span className="block h-0.5 w-8 overflow-hidden bg-sheet/20">
              <span
                className={cn(
                  "block h-full origin-left bg-sheet",
                  index === current
                    ? "animate-[fill-up_6s_linear_both]"
                    : "scale-x-0",
                )}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
