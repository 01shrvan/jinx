import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

export type CatMood = "waiting" | "working" | "done";

const HEAD =
  "M11 27 12 7.5c0-1.6 1.8-2.4 3-1.4l10.6 9.2a27 27 0 0 1 12.8 0L49 6.1c1.2-1 3-.2 3 1.4L53 27c2.6 4.6 3.4 9.6 2 14.6C52 52 43 57 32 57S12 52 9 41.600c-1.400-5-.6-10 2-14.600Z";

export function CatMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d={`${HEAD}M22 30.500c-3.200 0-5.500 2.600-5.500 5.800s2.300 5.700 5.500 5.700 5.500-2.500 5.500-5.700-2.300-5.800-5.500-5.800Zm20 0c-3.200 0-5.500 2.600-5.500 5.800s2.300 5.700 5.500 5.700 5.500-2.500 5.500-5.700-2.300-5.800-5.500-5.800Z`}
      />
      <path
        fill="currentColor"
        d="M20.600 32h2.800v8.600h-2.800zM40.600 32h2.800v8.600h-2.800z"
      />
    </svg>
  );
}

function Eyes({ mood }: { mood: CatMood }) {
  if (mood === "done") {
    return (
      <g
        fill="none"
        stroke="var(--eye)"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M17 37q5-6 10 0" />
        <path d="M37 37q5-6 10 0" />
      </g>
    );
  }

  return (
    <g
      className="animate-blink"
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      <ellipse cx="22" cy="36" rx="6" ry="6.200" fill="var(--eye)" />
      <ellipse cx="42" cy="36" rx="6" ry="6.200" fill="var(--eye)" />
      <g className={cn(mood === "working" && "animate-look")}>
        <ellipse cx="22" cy="36" rx="1.900" ry="5" fill="var(--ink)" />
        <ellipse cx="42" cy="36" rx="1.900" ry="5" fill="var(--ink)" />
      </g>
    </g>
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
      <path d={HEAD} fill="var(--ink)" />
      <path
        d="M16 13.500 22 19l-6.500 5zM48 13.500 42 19l6.500 5z"
        fill="var(--graphite)"
      />
      <Eyes mood={mood} />
      <path d="M29.500 44h5L32 46.800z" fill="var(--claw)" />
      <path
        d="M32 47c0 3-4 3.500-5.500 1.500M32 47c0 3 4 3.500 5.500 1.500"
        fill="none"
        stroke="var(--pencil)"
        strokeWidth="1.300"
        strokeLinecap="round"
      />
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
      <g transform="translate(22 0) scale(1.180)">
        <path d={HEAD} fill="var(--ink)" />
        <Eyes mood="working" />
        <path d="M29.500 44h5L32 46.800z" fill="var(--claw)" />
      </g>
      <g fill="var(--ink)" stroke="var(--sheet)" strokeWidth="1.500">
        <path d="M10 62V54a11 9 0 0 1 22 0v8zM88 62V54a11 9 0 0 1 22 0v8z" />
        <path d="M17.500 62v-6M24.500 62v-6M95.500 62v-6M102.500 62v-6" />
      </g>
    </svg>
  );
}
