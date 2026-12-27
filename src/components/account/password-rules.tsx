import { TickIcon } from "@/components/common/icons";
import { PASSWORD_RULES } from "@/lib/password";
import { cn } from "@/lib/utils";

export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 text-[13px]">
      {PASSWORD_RULES.map(({ text, isMet }) => {
        const isDone = isMet(password);
        return (
          <li
            key={text}
            className={cn(
              "flex items-center gap-2 transition-colors smooth",
              isDone ? "text-sheet" : "text-sheet/50",
            )}
          >
            <span
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-full border text-[10px] transition-colors smooth",
                isDone
                  ? "border-eye bg-eye text-ink"
                  : "border-sheet/30 text-transparent",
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
