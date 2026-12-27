"use client";

import { motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useTransition,
} from "react";
import { CatGrin, type CatMood } from "./cat";

type Phase = "away" | "rising" | "up" | "leaving";
type Visit = (href: string, isFresh?: boolean) => void;

const LAYERS = [
  "var(--spark-soft)",
  "var(--spark)",
  "var(--spark-deep)",
  "var(--ink)",
];
const TOP_LAYER = LAYERS.length - 1;
const STAGGER = 0.045;

const MOODS: Record<Phase, CatMood> = {
  away: "waiting",
  rising: "waiting",
  up: "working",
  leaving: "done",
};

const VisitContext = createContext<Visit>(() => {});

export function useVisit(): Visit {
  return useContext(VisitContext);
}

function Ears({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 640 120"
      className="absolute bottom-[calc(100%-2px)] left-1/2 w-[min(88vw,860px)] -translate-x-1/2"
      aria-hidden="true"
    >
      <path
        d="M20 120 34 6l46 30-10 20 78 64zM492 120 606 6l14 114z"
        fill={color}
      />
      {color === LAYERS[TOP_LAYER] && (
        <path
          d="m52 62 38 44-30 6zM590 50l-48 58 46 4z"
          fill="var(--graphite)"
        />
      )}
    </svg>
  );
}

function Cover({
  phase,
  onUp,
  onGone,
}: {
  phase: Phase;
  onUp: () => void;
  onGone: () => void;
}) {
  const isLeaving = phase === "leaving";

  return (
    <div
      className="fixed inset-0 z-[60] overflow-hidden one-color"
      aria-hidden="true"
    >
      {LAYERS.map((color, index) => (
        <motion.div
          key={color}
          initial={{ y: "135%" }}
          animate={{ y: isLeaving ? "135%" : "0%" }}
          transition={{
            duration: isLeaving ? 0.5 : 0.42,
            ease: isLeaving ? [0.6, 0, 0.3, 1] : [0.3, 0.8, 0.2, 1],
            delay: isLeaving
              ? 0.14 + (TOP_LAYER - index) * STAGGER
              : index * STAGGER,
          }}
          onAnimationComplete={() => {
            if (phase === "rising" && index === TOP_LAYER) onUp();
            if (isLeaving && index === 0) onGone();
          }}
          className="absolute inset-0 grid place-items-center will-change-transform"
          style={{ background: color }}
        >
          <Ears color={color} />
          {index === TOP_LAYER && (
            <CatGrin mood={MOODS[phase]} className="w-[min(74vw,480px)]" />
          )}
        </motion.div>
      ))}
    </div>
  );
}

export function PageCat({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isCalm = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("away");
  const [target, setTarget] = useState({ href: "", isFresh: false });
  const [isLoading, startLoading] = useTransition();

  function open(href: string, isFresh: boolean) {
    router.push(href);
    if (isFresh) router.refresh();
  }

  function visit(href: string, isFresh = false) {
    if (phase !== "away") return;
    const isSamePage = href.split(/[?#]/)[0] === pathname;
    if (isCalm || isSamePage) {
      open(href, isFresh);
      return;
    }
    router.prefetch(href);
    setTarget({ href, isFresh });
    setPhase("rising");
  }

  function load() {
    setPhase("up");
    startLoading(() => open(target.href, target.isFresh));
  }

  useEffect(() => {
    if (phase === "up" && !isLoading) setPhase("leaving");
  }, [phase, isLoading]);

  return (
    <VisitContext value={visit}>
      {children}
      {phase !== "away" && (
        <Cover phase={phase} onUp={load} onGone={() => setPhase("away")} />
      )}
    </VisitContext>
  );
}
