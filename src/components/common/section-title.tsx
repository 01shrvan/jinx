import { Link } from "@/components/common/link";
import { CatFace, type CatMood } from "@/components/common/cat";
import { offsetButton } from "@/components/common/offset-button";
import type { AgentName } from "@/engine/check";

export function SectionTitle({
  title,
  text,
  agent,
  mood,
  color = "var(--moss)",
  action,
}: {
  title: string;
  text: string;
  agent?: AgentName;
  mood?: CatMood;
  color?: string;
  action?: { href: string; label: string };
}) {
  return (
    <header className="reveal">
      <span
        className="relative block size-18 overflow-hidden rounded-full border-2 border-ink"
        style={{ background: color }}
      >
        <CatFace
          agent={agent}
          mood={mood}
          className="absolute inset-x-1 top-2.5"
        />
      </span>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h2 className="font-poster text-4xl leading-[1.05] font-semibold tracking-[-0.025em] text-balance md:text-[56px]">
            {title}
          </h2>
          <p className="mt-4 max-w-[54ch] font-mono text-[15px] leading-relaxed text-balance text-graphite">
            {text}
          </p>
        </div>
        {action && (
          <Link href={action.href} className={offsetButton({ tone: "dark" })}>
            {action.label}
          </Link>
        )}
      </div>
    </header>
  );
}
