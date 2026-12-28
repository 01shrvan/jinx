import { TickIcon } from "@/components/common/icons";
import { PASSWORD_RULES } from "@/lib/password";
import { cn } from "@/lib/utils";

const STYLES = {
  door: {
    done: "text-sheet",
    missing: "text-sheet/50",
    tick: "border-eye bg-eye text-ink",
    empty: "border-sheet/30 text-transparent",
  },
  app: {
    done: "text-words",
    missing: "text-whisper",
    tick: "border-spark bg-spark text-on-spark",
    empty: "border-whisper text-transparent",
  },
};

export function PasswordRules({
  password,
  place = "door",
}: {
  password: string;
  place?: keyof typeof STYLES;
}) {
  const style = STYLES[place];
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 text-[13px]">
      {PASSWORD_RULES.map(({ text, isMet }) => {
        const isDone = isMet(password);
        return (
          <li
            key={text}
            className={cn(
              "flex items-center gap-2 transition-colors smooth",
              isDone ? style.done : style.missing,
            )}
          >
            <span
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-full border text-[10px] transition-colors smooth",
                isDone ? style.tick : style.empty,
              )}
            >
              <TickIcon />
            </span>
            {text}
            <span className="sr-only">{isDone ? ", done" : ", missing"}</span>
          </li>
        );
      })}
    </ul>
  );
}
