import { useId } from "react";
import { cn } from "@/lib/utils";

export function CatPattern({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-sheet opacity-[0.09]",
        className,
      )}
      aria-hidden="true"
    >
      <pattern
        id={id}
        width="46"
        height="34"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-8)"
      >
        <path
          d="M8 20 6 7l6 4h7l6-4-2 13M11 16l3 1.500M20 16l-3 1.500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.500"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
