import type { Plan } from "./scout";
import { shorten, withoutDashes } from "./text";

export function replyWithoutSearch(plan: Plan): string | null {
  const example = shorten(withoutDashes(plan.tryInstead), 80);
  const suggestion = example || "an app that splits a bill from a photo";
  switch (plan.kind) {
    case "question":
      return `Jinx only finds who already built an idea. Try something like “${suggestion}”.`;
    case "unclear":
      return `That's too little to search for. Say what it does, like “${suggestion}”.`;
    case "harmful":
      return "Jinx can't help with this one.";
    default:
      return null;
  }
}

export function replyWithoutSite(idea: string, notice?: string): string {
  const name = shorten(idea, 40);
  return (
    notice ??
    `We couldn't open a site for “${name}”. Paste its address, or say what it does.`
  );
}
