import type { Metadata } from "next";
import { PeekingCat } from "@/components/common/cat";
import { SlantedPair } from "@/components/common/comic";
import { Link } from "@/components/common/link";
import { PageShell } from "@/components/common/page-shell";
import { offsetButton } from "@/components/common/offset-button";
import { PlainAnswer } from "@/components/common/plain-answer";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "What you agree to when you use Jinx: whose ideas they are, what it can get wrong and what we ask of you.",
};

export default function TermsPage() {
  return (
    <PageShell
      title="The house rules"
      text="What you agree to when you use Jinx, in plain words. Last changed on 28 December 2026."
    >
      <div className="mt-14 grid gap-4">
        <SlantedPair
          leftColor="var(--moss-pale)"
          left={
            <PlainAnswer title="Your idea is still yours">
              Typing it here doesn't give us any right to it. You only let us
              use it to run your check and show you the answer. If you turn on a
              public link, you choose to show that check to others.
            </PlainAnswer>
          }
          right={
            <PlainAnswer title="It can be wrong">
              Jinx searches the public web and uses AI to read it. It can miss
              someone or misread a page. Nobody found doesn't mean nobody
              exists. Open the sites yourself before you decide. This is not
              legal, patent or trademark advice.
            </PlainAnswer>
          }
        />
        <SlantedPair
          leansRight
          rightColor="var(--straw-pale)"
          left={
            <PlainAnswer title="Play fair">
              Use it for ideas you want to check yourself. Don't send checks by
              script, try to break in, get around the daily limit or use it to
              hurt someone. We can close an account that does.
            </PlainAnswer>
          }
          right={
            <PlainAnswer title="Other people's sites">
              Names, pictures and quotes belong to the sites they come from. We
              keep quotes short and link to the page. If one of them is yours,
              you can{" "}
              <Link href="/removal" className="underline underline-offset-4">
                ask us to remove it
              </Link>
              .
            </PlainAnswer>
          }
        />
        <section className="relative mt-16 flex flex-wrap items-end justify-between gap-6 bg-ink p-6 text-sheet md:p-9">
          <PeekingCat className="absolute right-[10%] bottom-full h-16" />
          <div>
            <h2 className="font-poster text-[28px] leading-tight font-medium">
              No promises
            </h2>
            <p className="mt-3 max-w-[52ch] leading-relaxed text-sheet/75">
              Jinx is free and comes as it is. It can change, break or stop, so
              don't make it the only thing a big decision rests on. If these
              rules change, the date at the top changes too.
            </p>
          </div>
          <Link href="/privacy" className={offsetButton()}>
            Read about privacy
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
