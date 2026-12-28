"use client";

import { AnimatePresence, motion } from "motion/react";
import { appButton } from "@/components/common/app-button";
import { Burst } from "@/components/common/comic";
import { ArrowIcon, OutsideIcon, PawIcon } from "@/components/common/icons";
import type { Need } from "@/db/schema";
import type { CheckSite } from "@/lib/check-state";
import { linkToQuote } from "@/lib/quote-link";

function describeMatch({ role, match }: CheckSite): string {
  if (role === "subject") return "You typed this";
  return match === "same" ? "Same thing" : "Part of it";
}

const SETTLE = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const;

function Quotes({ site, needs }: { site: CheckSite; needs: Need[] }) {
  return (
    <ul className="mt-6 grid gap-5">
      {site.proofs.map((proof) => (
        <li key={proof.need} className="grid grid-cols-[auto_1fr] gap-3.5">
          <PawIcon className="mt-1 size-4.5 text-spark" />
          <div>
            <a
              href={linkToQuote(proof.url ?? site.url, proof.quote)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              title="See this line on their page"
              className="text-[17px] leading-snug decoration-spark underline-offset-4 hover:underline"
            >
              <q>{proof.quote}</q>
            </a>
            <p className="mt-1 text-[13px] text-whisper">
              {needs.find((need) => need.id === proof.need)?.text}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Rival({
  site,
  needs,
  index,
  total,
  onPick,
}: {
  site: CheckSite;
  needs: Need[];
  index: number;
  total: number;
  onPick: (index: number) => void;
}) {
  const step = (by: number) => onPick((index + by + total) % total);

  return (
    <section aria-label="Picked rival" className="scroll-mt-28 lg:min-h-118">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={site.key}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={SETTLE}
          className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[1.2fr_1fr]"
        >
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={`Open ${site.name}`}
            className="group relative block"
          >
            <span className="block aspect-[3/2] overflow-hidden rounded-xl border-2 border-sheet bg-sheet">
              {site.screenshot ? (
                <img
                  src={`/api/screenshots/${site.screenshot}`}
                  alt={`Homepage of ${site.name}`}
                  className="size-full object-cover object-top transition-transform duration-700 ease-settle group-hover:scale-[1.03]"
                />
              ) : (
                <span className="grid size-full place-items-center px-6 text-center text-2xl font-medium break-all text-ink">
                  {site.host}
                </span>
              )}
            </span>
            <Burst className="absolute right-0 -bottom-10 h-28 w-40 text-xl leading-none text-on-spark md:-right-8">
              {describeMatch(site)}
            </Burst>
          </a>
          <div className="min-w-0 max-lg:pt-6">
            <h2 className="text-3xl leading-[1.08] font-medium tracking-tight text-balance break-words md:text-[40px]">
              {site.name}
            </h2>
            {site.why && (
              <p className="mt-3 text-[17px] leading-snug">{site.why}</p>
            )}
            <Quotes site={site} needs={needs} />
            {site.readAt && (
              <p className="mt-5 text-[13px] text-whisper">
                Its website didn&apos;t open for us, so this is from its App
                Store page.
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={appButton({ tone: "spark" })}
              >
                <OutsideIcon />
                <span className="max-w-48 truncate">{site.host}</span>
              </a>
              {total > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous rival"
                    onClick={() => step(-1)}
                    className={appButton({ size: "square" })}
                  >
                    <ArrowIcon className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next rival"
                    onClick={() => step(1)}
                    className={appButton({ size: "square" })}
                  >
                    <ArrowIcon />
                  </button>
                  <span className="ml-1 text-sm text-whisper tabular-nums">
                    {index + 1} of {total}
                  </span>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
