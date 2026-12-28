import { PawIcon } from "@/components/common/icons";
import type { Allowance } from "@/lib/allowance";
import { cn } from "@/lib/utils";

export function CheckPaws({ allowance }: { allowance: Allowance }) {
  const { left, perDay, nextBack, note } = allowance;
  if (perDay === 0) return <p className="text-[15px]">{note}</p>;

  return (
    <div>
      <p className="text-3xl font-medium tracking-tight tabular-nums">
        {left} of {perDay} left
      </p>
      <div
        aria-hidden="true"
        className="mt-4 flex max-w-120 flex-wrap gap-1.5 text-[19px]"
      >
        {Array.from({ length: perDay }, (_, index) => (
          <PawIcon
            key={index}
            className={cn(index < left ? "text-spark" : "text-words/18")}
          />
        ))}
      </div>
      <p className="mt-4 text-sm text-whisper">
        {nextBack
          ? `You get the next one back ${nextBack}.`
          : "You haven't used any."}
      </p>
    </div>
  );
}
