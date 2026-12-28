import type { Metadata } from "next";
import { Link } from "@/components/common/link";
import { PeekingCat } from "@/components/common/cat";
import { SlantedPair } from "@/components/common/comic";
import { offsetButton } from "@/components/common/offset-button";
import { PageShell } from "@/components/common/page-shell";
import { PlainAnswer } from "@/components/common/plain-answer";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Who can see the idea you type, where it goes, what Jinx keeps and how to delete all of it.",
};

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
            <PlainAnswer title="Who can see your idea">
              Only you. A check opens in the browser that started it, or in your
              account if you signed in. If you turn on its public link, anyone
              with that link can see the idea, the sites and the quotes. Turn
              the link off and it stops working.
            </PlainAnswer>
          }
          right={
            <PlainAnswer title="Where your idea goes">
              To run a check, your idea is sent to an AI model. If you added
              your own key, that is the company the key belongs to, under its
              own terms. On Gemini&apos;s free plan, Google may use it to
              improve its products. Short searches based on it go to a web
              search, Hacker News, GitHub and the App Store. The sites we open
              are not told what your idea is.
            </PlainAnswer>
          }
        />
        <SlantedPair
          leansRight
          rightColor="var(--straw-pale)"
          left={
            <PlainAnswer title="What we keep">
              Your idea, the sites found, the quotes and the pictures of their
              pages. If you make an account, your email and a scrambled form of
              your password. If you add an AI key, it is stored locked, used
              only for your checks, and deleted when you remove it. Emails go
              out through Brevo, so it handles your email address. We also keep
              a scrambled form of your internet address, only to count free
              checks. The count is wiped after two days.
            </PlainAnswer>
          }
          right={
            <PlainAnswer title="Cookies">
              One cookie remembers which checks are yours. If you sign in,
              another keeps you signed in. There are no ads and no tracking.
            </PlainAnswer>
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
