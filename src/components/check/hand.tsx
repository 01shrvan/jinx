"use client";

import { AnimatePresence, motion } from "motion/react";
import { CatMark } from "@/components/common/cat";
import type { CheckSite } from "@/lib/check-state";
import { cn } from "@/lib/utils";

const SETTLE = { duration: 0.6, ease: [0.16, 1, 0.3, 1] } as const;
const WIDEST_GAP = 150;
const FULL_HAND = 7;

const PLACE =
  "z-(--order) shrink-0 snap-center transition-[left,top,rotate] duration-700 ease-settle md:absolute md:top-(--drop) md:left-(--left) md:rotate-(--tilt)";

function placeCard(index: number, total: number) {
  const middle = (total - 1) / 2;
  const fromMiddle = index - middle;
  const turn = middle === 0 ? 0 : fromMiddle / middle;
  const gap = `min((100% - var(--card)) / ${Math.max(total - 1, 1)}, ${WIDEST_GAP}px)`;

  return {
    "--left": `calc(50% - var(--card) / 2 + ${fromMiddle} * ${gap})`,
    "--tilt": `${(turn * 7).toFixed(2)}deg`,
    "--drop": `${(turn * turn * 30).toFixed(1)}px`,
    "--order": index + 1,
  } as React.CSSProperties;
}

function CardFront({ site }: { site: CheckSite }) {
  return (
    <span className="absolute inset-0 overflow-hidden rounded-lg border-2 border-sheet bg-sheet shadow-xl transition-colors duration-300 backface-hidden group-aria-pressed:border-spark">
      <span className="grid size-full place-items-center px-3 text-center text-sm text-ink">
        {site.host}
      </span>
      {site.screenshot && (
        <img
          src={`/api/screenshots/${site.screenshot}`}
          alt=""
          className="absolute inset-0 size-full object-cover object-top"
        />
      )}
    </span>
  );
}

function CardBack({ host }: { host?: string }) {
  return (
    <span className="absolute inset-0 flex rotate-y-180 flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border-2 border-sheet bg-spark px-3 text-on-spark shadow-xl backface-hidden">
      <CatMark className="size-9" />
      {host && <span className="max-w-full truncate text-xs">{host}</span>}
    </span>
  );
}

function BlankCard() {
  return (
    <span className="relative block aspect-[3/2] w-(--card) rotate-y-180 opacity-45 transform-3d">
      <CardBack />
    </span>
  );
}

export function Hand({
  sites,
  isLooking,
  picked,
  onPick,
}: {
  sites: CheckSite[];
  isLooking: boolean;
  picked: CheckSite | undefined;
  onPick: (index: number) => void;
}) {
  const blanks = isLooking ? Math.max(0, FULL_HAND - sites.length) : 0;
  const total = sites.length + blanks;

  return (
    <ul className="flex snap-x [scrollbar-width:none] gap-3 overflow-x-auto px-5 pt-9 pb-4 [--card:168px] md:relative md:block md:h-50 md:overflow-visible md:p-0 md:[--card:210px]">
      <AnimatePresence initial={false}>
        {sites.map((site, index) => {
          const isOpen = site.state === "open";
          return (
            <motion.li
              key={site.key}
              initial={{ opacity: 0, y: 70 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 70 }}
              transition={SETTLE}
              style={placeCard(index, total)}
              className={cn(PLACE, "hover:z-50 has-focus-visible:z-50")}
            >
              <button
                type="button"
                disabled={!isOpen}
                aria-pressed={site === picked}
                aria-label={isOpen ? site.name : `Opening ${site.host}`}
                onClick={() => onPick(index)}
                className="group relative block aspect-[3/2] w-(--card) transition-[translate,scale] duration-400 ease-settle perspective-distant focus-visible:-translate-y-5 enabled:hover:-translate-y-5 enabled:hover:scale-108"
              >
                <span
                  className={cn(
                    "relative block size-full transition-transform duration-700 ease-settle transform-3d",
                    !isOpen && "rotate-y-180",
                  )}
                >
                  <CardFront site={site} />
                  <CardBack host={site.host} />
                </span>
                <span className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 max-w-60 -translate-x-1/2 truncate rounded-full bg-sheet px-3 py-1 text-[13px] text-ink opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:hidden">
                  {isOpen ? site.name : `Opening ${site.host}`}
                </span>
              </button>
            </motion.li>
          );
        })}
        {Array.from({ length: blanks }, (_, blank) => (
          <motion.li
            key={`blank-${FULL_HAND - blank}`}
            initial={{ opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SETTLE}
            style={placeCard(sites.length + blank, total)}
            className={PLACE}
          >
            <BlankCard />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
