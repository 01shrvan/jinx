import { cn } from "@/lib/utils";

const DOTS = {
  same: "border-spark bg-spark",
  part: "border-spark bg-linear-to-r from-spark from-50% to-transparent to-50%",
  clear: "border-spark",
  busy: "animate-pulse border-spark bg-spark",
  quiet: "border-whisper",
};

export function Pill({
  tone,
  children,
}: {
  tone: keyof typeof DOTS;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded bg-wash px-2 text-xs whitespace-nowrap">
      <span className={cn("size-2 rounded-full border", DOTS[tone])} />
      {children}
    </span>
  );
}
