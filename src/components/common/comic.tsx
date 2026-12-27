import { cn } from "@/lib/utils";

type SlantedPairProps = {
  left: React.ReactNode;
  right: React.ReactNode;
  leftColor?: string;
  rightColor?: string;
  leansRight?: boolean;
  className?: string;
};

export function SlantedPair({
  left,
  right,
  leftColor = "var(--sheet)",
  rightColor = "var(--sheet)",
  leansRight = false,
  className,
}: SlantedPairProps) {
  const top = leansRight ? 47 : 53;
  const bottom = leansRight ? 53 : 47;
  const line = {
    stroke: "var(--ink)",
    strokeWidth: 2,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <div className={cn("relative grid reveal gap-4 md:grid-cols-2", className)}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible max-md:hidden"
      >
        <path
          d={`M0 0H${top - 0.7}L${bottom - 0.7} 100H0Z`}
          fill={leftColor}
          {...line}
        />
        <path
          d={`M${top + 0.7} 0H100V100H${bottom + 0.7}Z`}
          fill={rightColor}
          {...line}
        />
      </svg>
      <div
        className="relative border-ink max-md:border-2 max-md:bg-(--panel) md:pr-[8%]"
        style={{ "--panel": leftColor } as React.CSSProperties}
      >
        {left}
      </div>
      <div
        className="relative border-ink max-md:border-2 max-md:bg-(--panel) md:pl-[8%]"
        style={{ "--panel": rightColor } as React.CSSProperties}
      >
        {right}
      </div>
    </div>
  );
}

export function Bubble({
  children,
  flipped,
}: {
  children: React.ReactNode;
  flipped?: boolean;
}) {
  return (
    <div className="relative rounded-2xl border-2 border-ink bg-sheet px-5 py-4 text-lg leading-snug">
      {children}
      <svg
        viewBox="0 0 30 26"
        aria-hidden="true"
        className={cn(
          "absolute top-[calc(100%-2px)] h-6 w-7",
          flipped ? "right-14 -scale-x-100" : "left-14",
        )}
      >
        <path
          d="M2 0 5 24 28 0"
          fill="var(--sheet)"
          stroke="var(--ink)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export function Burst({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const points = Array.from({ length: 28 }, (_, index) => {
    const angle = (index / 28) * Math.PI * 2;
    const reach = index % 2 === 0 ? 48 + ((index * 5) % 3) : 37;
    const x = 50 + Math.cos(angle) * reach;
    const y = 50 + Math.sin(angle) * reach;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <span
      className={cn(
        "relative grid h-32 w-44 -rotate-6 place-items-center text-center font-poster text-4xl font-semibold tracking-[-0.02em] text-ink",
        className,
      )}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        <polygon
          points={points}
          fill="var(--eye)"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
