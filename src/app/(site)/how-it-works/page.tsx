import type { Metadata } from "next";
import { AgentPortrait } from "@/components/common/cat";
import { CatPattern } from "@/components/common/cat-pattern";
import { Closing } from "@/components/common/closing";
import { SlantedPair } from "@/components/common/comic";
import { PageShell } from "@/components/common/page-shell";
import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Five cats search the web, dig up old launches, open every site and quote the line that proves your idea already exists.",
};

const WORK: Record<AgentName, { title: string; text: string }> = {
  scout: {
    title: "Scout searches",
    text: "Your line is turned into two to five things that make it your idea. Then Scout searches the web the way a customer would, and looks for alternatives to whatever it finds.",
  },
  digger: {
    title: "Digger goes deeper",
    text: "It looks through launches on Hacker News, projects on GitHub and list articles, because small and dead products rarely show up in a normal search.",
  },
  opener: {
    title: "Opener visits every site",
    text: "Each one is opened in a real browser. It reads the page and takes a picture. If a site blocks it or doesn't load, you are told that.",
  },
  judge: {
    title: "Judge compares",
    text: "It holds each page against your idea and copies the line that proves each part. If the copied words are not on the page, the match is thrown away.",
  },
  listener: {
    title: "Listener reads complaints",
    text: "For the closest ones it reads Hacker News comments and App Store reviews, and copies what people are unhappy about.",
  },
};

const LIMITS = [
  "It can miss someone. Finding nobody means Jinx found nobody, not that nobody exists.",
  "It reads the page a site opens on. Something mentioned only deep inside a site can be missed.",
  "It can't read sites that block robots or need a login.",
  "Same thing means every must have is on their page. It doesn't mean they do it well.",
];

function colorOf(agent: AgentName): string | undefined {
  return AGENTS.find(({ name }) => name === agent)?.color;
}

function Job({
  agent,
  alignRight,
  isWide,
}: {
  agent: AgentName;
  alignRight?: boolean;
  isWide?: boolean;
}) {
  const { title, text } = WORK[agent];
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-6 p-6 md:p-9",
        alignRight && "md:items-end md:text-right",
        isWide && "md:flex-row md:items-center md:gap-10",
      )}
    >
      <AgentPortrait
        agent={agent}
        mood="working"
        className="size-36 rounded-none border-0 md:size-48"
      />
      <div className="border-2 border-ink bg-sheet p-5">
        <h2 className="font-poster text-[28px] leading-tight font-medium">
          {title}
        </h2>
        <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-graphite">
          {text}
        </p>
      </div>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <PageShell
        title="How it works"
        text="Five cats work on every check. You can watch them while they do it."
      >
        <div className="mt-14 grid gap-4">
          <SlantedPair
            leftColor={colorOf("scout")}
            rightColor={colorOf("digger")}
            left={<Job agent="scout" />}
            right={<Job agent="digger" alignRight />}
          />
          <SlantedPair
            leansRight
            leftColor={colorOf("opener")}
            rightColor={colorOf("judge")}
            left={<Job agent="opener" />}
            right={<Job agent="judge" alignRight />}
          />
          <div className="reveal border-2 border-ink bg-moss-pale">
            <Job agent="listener" isWide />
          </div>
        </div>
      </PageShell>

      <section className="relative overflow-hidden bg-ink text-sheet">
        <CatPattern />
        <div className="relative mx-auto max-w-[1180px] px-5 py-20 md:py-28">
          <h2 className="font-poster text-4xl leading-tight font-semibold tracking-[-0.025em] md:text-6xl">
            What it can&apos;t do
          </h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {LIMITS.map((limit) => (
              <li
                key={limit}
                className="border border-sheet/25 bg-ink p-6 text-lg leading-snug"
              >
                {limit}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Closing title="Try yours" />
    </>
  );
}
