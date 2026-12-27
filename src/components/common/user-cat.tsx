import { cn } from "@/lib/utils";
import { CatFace, type CatMood } from "./cat";

const COLORS = ["bg-spark", "bg-spark-soft", "bg-spark-deep", "bg-sheet"];
const MOODS: CatMood[] = ["waiting", "done", "watching"];

const EXTRAS = [
  null,
  <path
    key="crown"
    d="m19 15-1.500-12 7.500 5.500L32 1l7 7.500L46.500 3 45 15z"
    fill="var(--straw)"
  />,
  <g key="bow" fill="var(--claw)">
    <path d="m48 13-10-6v12zM48 13l10-6v12z" />
    <circle cx="48" cy="13" r="3" />
  </g>,
  <g key="glasses" fill="none" stroke="var(--sheet)" strokeWidth="2.500">
    <circle cx="21.500" cy="34" r="8.500" />
    <circle cx="42.500" cy="34" r="8.500" />
    <path d="M30 33q2-1.500 4 0" />
  </g>,
  <g key="party hat">
    <path d="m22 16 10-15 10 15q-10 4-20 0z" fill="var(--claw)" />
    <path d="m27.500 8 9 1M24.500 12.500l15 1" stroke="var(--sheet)" />
    <circle cx="32" cy="3" r="2.800" fill="var(--straw)" />
  </g>,
  <g key="flower" fill="var(--sheet)">
    <circle cx="13" cy="10" r="4" />
    <circle cx="19" cy="14.500" r="4" />
    <circle cx="16.500" cy="21" r="4" />
    <circle cx="9.500" cy="21" r="4" />
    <circle cx="7" cy="14.500" r="4" />
    <circle cx="13" cy="16" r="3.500" fill="var(--straw)" />
  </g>,
  <g key="bell">
    <path
      d="M17 50q15 8 30 0"
      fill="none"
      stroke="var(--claw)"
      strokeWidth="5"
    />
    <circle cx="32" cy="55.500" r="5" fill="var(--straw)" />
    <path d="M32 55.500v4" />
  </g>,
  <g key="eyepatch">
    <path d="m11 21 42 11" fill="none" stroke="var(--sheet)" />
    <path
      d="M35 26.500 51 30q0 11-8.500 11T35 26.500Z"
      fill="var(--graphite)"
      stroke="var(--sheet)"
    />
  </g>,
  <g key="bandana">
    <path d="M10.500 21q21.500-10 43 0l-.5 6q-21-9-42 0z" fill="var(--claw)" />
    <path
      d="M20 20.500h.1M28 18.800h.1M36 18.800h.1M44 20.500h.1"
      stroke="var(--sheet)"
      strokeWidth="2.500"
      strokeLinecap="round"
    />
  </g>,
];

function toNumber(seed: string): number {
  let value = 7;
  for (const letter of seed) {
    value = (value * 31 + letter.charCodeAt(0)) >>> 0;
  }
  return value;
}

export function UserCat({
  seed,
  className,
}: {
  seed: string;
  className?: string;
}) {
  const number = toNumber(seed);
  const color = COLORS[number % COLORS.length];
  const rest = Math.floor(number / COLORS.length);
  const extra = EXTRAS[rest % EXTRAS.length];
  const mood = MOODS[Math.floor(rest / EXTRAS.length) % MOODS.length];

  return (
    <span
      className={cn(
        "relative block size-10 shrink-0 overflow-hidden rounded-md one-color",
        color,
        className,
      )}
    >
      <CatFace mood={mood} className="absolute inset-x-0 top-[10%] w-full" />
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-x-0 top-[10%] w-full overflow-visible"
        stroke="var(--ink)"
        strokeWidth="1.800"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {extra}
      </svg>
    </span>
  );
}
