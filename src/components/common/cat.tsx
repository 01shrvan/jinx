import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

export type CatMood = "waiting" | "working" | "watching" | "done" | "asleep";

export const HEAD =
  "M12 29 7.500 5l9 5.500-1.500 3.500L25 18c4.500-1.300 9.500-1.300 14 0L56.500 5 52 29l6 4.500-5 2 3.500 6-6 .5C46.500 51.500 39.500 56 32 56s-14.500-4.500-18.500-14l-6-.5 3.500-6-5-2Z";
export const LEFT_EYE =
  "M14 29.500c5-2.500 11.500 0 14.500 7.500-6.500 3-13 .5-14.500-7.500Z";
export const RIGHT_EYE =
  "M50 29.500c-5-2.500-11.500 0-14.500 7.500 6.500 3 13 .5 14.500-7.500Z";
export const BODY =
  "M54 88c-14 26-24 52-24 78 0 14 8 24 20 24h52c14 0 22-10 22-24 0-26-10-54-24-78Z";
export const TAIL = "m108 176 38-6-17-26 25-20-17-30";

export function CatMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d={HEAD + LEFT_EYE + RIGHT_EYE}
      />
      <path
        fill="currentColor"
        d="M20.200 29.500h2.600v9h-2.600zM41.200 29.500h2.600v9h-2.600z"
      />
    </svg>
  );
}

function Eyes({ mood }: { mood: CatMood }) {
  const isAsleep = mood === "asleep";
  return (
    <>
      <path
        d="M15 34q6 4 12 1.500M49 34q-6 4-12 1.500"
        fill="none"
        stroke="var(--eye)"
        strokeWidth="2.500"
        strokeLinecap="round"
        className={cn(
          "transition-opacity duration-200",
          !isAsleep && "opacity-0",
        )}
      />
      <g
        className={cn(
          "origin-[32px_35px] transition duration-200",
          isAsleep && "scale-y-0 opacity-0",
        )}
      >
        {mood === "done" ? (
          <path
            d="M15 35q7-5 13 1.500"
            fill="none"
            stroke="var(--eye)"
            strokeWidth="2.800"
            strokeLinecap="round"
          />
        ) : (
          <path d={LEFT_EYE} fill="var(--eye)" />
        )}
        <path d={RIGHT_EYE} fill="var(--eye)" />
        <g
          className={cn(
            mood === "working" && "animate-look",
            mood === "watching" && "follow-pointer",
          )}
          fill="var(--ink)"
        >
          {mood !== "done" && (
            <ellipse cx="22.500" cy="34" rx="1.700" ry="4.300" />
          )}
          <ellipse cx="42.500" cy="34" rx="1.700" ry="4.300" />
        </g>
      </g>
    </>
  );
}

function Smirk() {
  return (
    <>
      <path d="M29.800 41h4.400L32 43.600z" fill="var(--claw)" />
      <path d="m35.500 47.500 2.200 4.200 1.900-5.400z" fill="var(--sheet)" />
      <path
        d="M24.500 46.500c5 2.300 12.500 2 17.500-2.500"
        fill="none"
        stroke="var(--sheet)"
        strokeWidth="1.700"
        strokeLinecap="round"
      />
    </>
  );
}

function Gear({ agent }: { agent: AgentName }) {
  const line = { stroke: "var(--ink)", strokeWidth: 2 };

  switch (agent) {
    case "scout":
      return (
        <g {...line}>
          <circle cx="42" cy="36" r="9" fill="none" stroke="var(--sheet)" />
          <path d="m48.500 43 7.500 9" stroke="var(--sheet)" strokeWidth="4" />
        </g>
      );
    case "digger":
      return (
        <g {...line} strokeLinejoin="round">
          <path d="M14 21a18 16 0 0 1 36 0Z" fill="var(--sheet)" />
          <path d="M9.500 21h45v4h-45z" fill="var(--sheet)" />
          <circle cx="32" cy="14" r="4.200" fill="var(--straw)" />
        </g>
      );
    case "opener":
      return (
        <g {...line} fill="var(--straw)" strokeLinejoin="round">
          <path d="M27 48h14v-2.500h3V48h3v-2.500h3V48h3v5H27z" />
          <circle cx="22" cy="50.500" r="6.500" />
          <circle cx="22" cy="50.500" r="2" fill="var(--ink)" />
        </g>
      );
    case "judge":
      return (
        <g {...line} fill="var(--sheet)">
          <path d="M14 24c0-10 8-16 18-16s18 6 18 16l-5-1-4 2-4-3-5 2-5-2-4 3-4-2Z" />
          <circle cx="11" cy="31" r="5" />
          <circle cx="53" cy="31" r="5" />
          <circle cx="10" cy="41" r="5" />
          <circle cx="54" cy="41" r="5" />
        </g>
      );
    case "listener":
      return (
        <g {...line}>
          <path
            d="M9 34a23 25 0 0 1 46 0"
            fill="none"
            stroke="var(--sheet)"
            strokeWidth="4"
          />
          <rect x="4" y="30" width="9" height="15" rx="4" fill="var(--claw)" />
          <rect x="51" y="30" width="9" height="15" rx="4" fill="var(--claw)" />
        </g>
      );
  }
}

export function CatGrin({
  mood,
  className,
}: {
  mood: CatMood;
  className?: string;
}) {
  return (
    <svg viewBox="12 27 40 27" className={className} aria-hidden="true">
      <Eyes mood={mood} />
      <Smirk />
    </svg>
  );
}

export function CatFace({
  mood = "waiting",
  agent,
  className,
}: {
  mood?: CatMood;
  agent?: AgentName;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d={HEAD}
        fill="var(--ink)"
        stroke="var(--ink)"
        strokeWidth="1.500"
        strokeLinejoin="round"
      />
      <path
        d="m14.500 13.500 5.500 5-3.500 5zM51 12.500l-7 6 4 5z"
        fill="var(--graphite)"
      />
      <Eyes mood={mood} />
      <Smirk />
      {agent && <Gear agent={agent} />}
    </svg>
  );
}

export function AgentPortrait({
  agent,
  mood,
  className,
}: {
  agent: AgentName;
  mood: CatMood;
  className?: string;
}) {
  const color = AGENTS.find((item) => item.name === agent)?.color;
  return (
    <span
      className={cn(
        "relative block size-12 shrink-0 overflow-hidden rounded-md border-2 border-ink",
        className,
      )}
      style={{ background: color }}
    >
      <CatFace
        agent={agent}
        mood={mood}
        className="absolute inset-x-0 top-[12%] w-full"
      />
    </span>
  );
}

export function PeekingCat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 62" className={className} aria-hidden="true">
      <g transform="translate(22 1) scale(1.180)">
        <path d={HEAD} fill="var(--ink)" />
        <Eyes mood="watching" />
        <path d="M29.800 41h4.400L32 43.600z" fill="var(--claw)" />
      </g>
      <g fill="var(--ink)" stroke="var(--sheet)" strokeWidth="1.500">
        <path d="M10 62V54a11 9 0 0 1 22 0v8zM88 62V54a11 9 0 0 1 22 0v8z" />
        <path d="M17.500 62v-6M24.500 62v-6M95.500 62v-6M102.500 62v-6" />
      </g>
    </svg>
  );
}

export function SittingCat({
  mood = "waiting",
  className,
}: {
  mood?: CatMood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 170 190" className={className} aria-hidden="true">
      <path
        d={TAIL}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="13"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d={BODY} fill="var(--ink)" />
      <path
        d="M66 190v-30M88 190v-30"
        stroke="var(--graphite)"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
      <path
        d="m66 112 5 7 5-6 5 8 5-8 5 6 4-7"
        fill="none"
        stroke="var(--graphite)"
        strokeWidth="2.500"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <g transform="translate(20 0) scale(1.750)">
        <path
          d={HEAD}
          fill="var(--ink)"
          stroke="var(--sheet)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="m14.500 13.500 5.500 5-3.500 5zM51 12.500l-7 6 4 5z"
          fill="var(--graphite)"
        />
        <Eyes mood={mood} />
        <Smirk />
      </g>
    </svg>
  );
}

export function LyingCat({
  mood = "watching",
  className,
}: {
  mood?: CatMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 180"
      className={cn("overflow-visible sticker", className)}
      aria-hidden="true"
    >
      <g className="origin-[226px_92px] animate-tail">
        <path
          d="M222 88c30 0 34 30 24 50-8 16 0 32 16 28"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="15"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M54 100c-4-34 34-52 78-48 50-10 104 8 104 48Z"
        fill="var(--ink)"
      />
      <path
        d="M58 88h22v36a11 11 0 0 1-22 0zM98 88h22v24a11 11 0 0 1-22 0z"
        fill="var(--ink)"
      />
      <path
        d="M65.500 132v-9M72.500 132v-9M105.500 120v-9M112.500 120v-9"
        stroke="var(--pencil)"
        strokeWidth="1.800"
        strokeLinecap="round"
      />
      <path
        d="M176 98c-4-18 6-32 24-34"
        fill="none"
        stroke="var(--graphite)"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
      <g transform="translate(22 0) rotate(-6 50 50) scale(1.620)">
        <path
          d={HEAD}
          fill="var(--ink)"
          stroke="var(--graphite)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="m14.500 13.500 5.500 5-3.500 5zM51 12.500l-7 6 4 5z"
          fill="var(--graphite)"
        />
        <Eyes mood={mood} />
        <Smirk />
      </g>
    </svg>
  );
}
