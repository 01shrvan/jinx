import { cn } from "@/lib/utils";

const ECHOES = [
  { color: "var(--claw)", step: 3 },
  { color: "var(--straw)", step: 2 },
  { color: "var(--eye)", step: 1 },
];

function EyeDot() {
  return (
    <svg viewBox="0 0 40 40" className="size-full overflow-visible">
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="var(--eye)"
        stroke="var(--ink)"
        strokeWidth="4"
      />
      <ellipse
        className="follow-pointer"
        cx="20"
        cy="20"
        rx="4.5"
        ry="12"
        fill="var(--ink)"
      />
    </svg>
  );
}

function Letters({ dot }: { dot: React.ReactNode }) {
  return (
    <>
      J
      <span className="relative">
        ı
        <span className="absolute bottom-[0.76em] left-1/2 size-[0.25em] -translate-x-1/2">
          {dot}
        </span>
      </span>
      nx
    </>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative font-poster leading-none font-semibold tracking-[-0.045em] whitespace-nowrap select-none [-webkit-text-stroke:0.028em_var(--ink)] [paint-order:stroke_fill]",
        className,
      )}
    >
      {ECHOES.map(({ color, step }) => (
        <span
          key={step}
          className="absolute inset-0 echo"
          style={{ color, "--step": step } as React.CSSProperties}
        >
          <Letters
            dot={
              <span className="block size-full rounded-full border-[0.018em] border-ink bg-current" />
            }
          />
        </span>
      ))}
      <span className="relative animate-[say-right_0.7s_var(--settle)_both] text-sheet">
        <Letters dot={<EyeDot />} />
      </span>
    </div>
  );
}
