"use client";

import { useEffect, useRef, useState } from "react";
import { LyingCat } from "@/components/common/cat";
import { cn } from "@/lib/utils";

export type LandingStep = {
  title: string;
  text: string;
  panel: React.ReactNode;
};

export function Steps({ steps }: { steps: LandingStep[] }) {
  const [active, setActive] = useState(0);
  const panels = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setActive(panels.current.indexOf(entry.target as HTMLLIElement));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const panel of panels.current) if (panel) observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-16 grid gap-12 lg:grid-cols-[330px_minmax(0,1fr)] lg:gap-20">
      <ol className="hidden content-start gap-9 lg:sticky lg:top-32 lg:grid lg:self-start">
        {steps.map((step, index) => (
          <li
            key={step.title}
            aria-current={index === active ? "step" : undefined}
            className={cn(
              "border-l-2 pl-5 transition-colors duration-500",
              index === active
                ? "border-ink"
                : "border-transparent text-pencil/70",
            )}
          >
            <h3 className="font-poster text-[22px] leading-tight font-medium">
              {step.title}
            </h3>
            <div
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-settle",
                index === active
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <p className="overflow-hidden text-graphite">
                <span className="block pt-2">{step.text}</span>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <ol className="grid gap-14">
        {steps.map((step, index) => (
          <li
            key={step.title}
            ref={(element) => {
              panels.current[index] = element;
            }}
          >
            <div className="mb-5 lg:hidden">
              <h3 className="font-poster text-2xl leading-tight font-medium">
                {step.title}
              </h3>
              <p className="mt-2 text-graphite">{step.text}</p>
            </div>
            <div className="relative">
              <div className="absolute -right-4 -bottom-4 size-full halftone text-ink/35 max-md:hidden" />
              {index === 0 && (
                <LyingCat className="absolute right-10 bottom-[calc(100%-56px)] z-10 h-34 max-lg:hidden" />
              )}
              <div className="relative border-2 border-ink bg-sheet">
                {step.panel}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
