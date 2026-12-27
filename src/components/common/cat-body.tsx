import { LEFT_EYE, RIGHT_EYE } from "./cat";

export function Ears() {
  return (
    <svg
      viewBox="0 0 64 24"
      className="absolute bottom-[calc(100%-9px)] left-3 h-6 w-16"
      aria-hidden="true"
    >
      <path d="M3 24 7 1l9 7-2 3 11 13zM39 24 57 1l4 23z" fill="var(--ink)" />
      <path d="m11 10 5 6-4 5zM54 9l-7 9 8 3z" fill="var(--graphite)" />
    </svg>
  );
}

export function Tail() {
  return (
    <svg
      viewBox="0 0 70 70"
      className="absolute bottom-3 left-[calc(100%-16px)] size-16 overflow-visible max-md:hidden"
      aria-hidden="true"
    >
      <path
        d="M0 56c30 6 40-10 34-26C29 16 38 4 54 10"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="13"
        strokeLinecap="round"
        className="origin-[0px_56px] animate-tail"
      />
    </svg>
  );
}

export function Eyes() {
  return (
    <svg viewBox="12 25 40 18" className="h-6 w-13" aria-hidden="true">
      <path d={LEFT_EYE + RIGHT_EYE} fill="var(--eye)" />
      <g className="follow-pointer" fill="var(--ink)">
        <ellipse cx="22.5" cy="34" rx="1.7" ry="4.3" />
        <ellipse cx="42" cy="34" rx="1.7" ry="4.3" />
      </g>
    </svg>
  );
}
