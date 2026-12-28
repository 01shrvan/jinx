import type { Metadata } from "next";
import { Link } from "@/components/common/link";
import { PeekingCat } from "@/components/common/cat";
import { SlantedPair } from "@/components/common/comic";
import { offsetButton } from "@/components/common/offset-button";
import { PageShell } from "@/components/common/page-shell";

export const metadata: Metadata = { title: "Privacy" };

function Answer({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-6 md:p-9">
      <h2 className="font-poster text-[28px] leading-tight font-medium">
        {title}
      </h2>
      <p className="mt-3 max-w-[48ch] leading-relaxed text-graphite">
        {children}
      </p>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <PageShell
      title="Your idea stays yours"
      text="What happens to the line you type, in plain words."
    >
      <div className="mt-14 grid gap-4">
        <SlantedPair
          leftColor="var(--moss-pale)"
          left={
            <Answer title="Who can see your idea">
              Only you. A check opens in the browser that started it, or in your
              account if you signed in. If you turn on its public link, anyone
              with that link can see the idea, the sites and the quotes. Turn
              the link off and it stops working.
            </Answer>
          }
          right={
            <Answer title="Where your idea goes">
              To run a check, your idea is sent to an AI model. Short searches
              based on it go to a web search, Hacker News, GitHub and the App
              Store. The sites we open are not told what your idea is.
            </Answer>
          }
        />
        <SlantedPair
          leansRight
          rightColor="var(--straw-pale)"
          left={
            <Answer title="What we keep">
              Your idea, the sites found, the quotes and the pictures of their
              pages. If you make an account, your email and a scrambled form of
              your password. We also keep a scrambled form of your internet
              address, only to count free checks. The count is wiped after two
              days.
            </Answer>
          }
          right={
            <Answer title="Cookies">
              One cookie remembers which checks are yours. If you sign in,
              another keeps you signed in. There are no ads and no tracking.
            </Answer>
          }
        />
        <section className="relative mt-16 flex flex-wrap items-end justify-between gap-6 bg-ink p-6 text-sheet md:p-9">
          <PeekingCat className="absolute right-[10%] bottom-full h-16" />
          <div>
            <h2 className="font-poster text-[28px] leading-tight font-medium">
              Deleting it
            </h2>
            <p className="mt-3 max-w-[48ch] leading-relaxed text-sheet/75">
              Delete an idea from My ideas and its checks, pictures and public
              link go with it. Delete your account from My account and
              everything goes at once.
            </p>
          </div>
          <Link href="/ideas" className={offsetButton()}>
            Open My ideas
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
