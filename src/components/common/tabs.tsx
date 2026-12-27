"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export type Tab<Value extends string> = {
  value: Value;
  label: string;
  count?: number;
};

export function Tabs<Value extends string>({
  label,
  tabs,
  current,
  onChange,
}: {
  label: string;
  tabs: Tab<Value>[];
  current: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex max-w-full gap-1 overflow-x-auto"
    >
      {tabs.map(({ value, label: text, count }) => {
        const isCurrent = value === current;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => onChange(value)}
            className={cn(
              "relative h-8 shrink-0 rounded-md px-3 text-[13px] transition-colors",
              isCurrent ? "text-words" : "text-whisper hover:text-words",
            )}
          >
            {isCurrent && (
              <motion.span
                layoutId={label}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-md bg-wash"
              />
            )}
            <span className="relative">
              {text}
              {count !== undefined && (
                <span className="ml-1.5 tabular-nums opacity-60">{count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
