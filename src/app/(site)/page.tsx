import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/common/site-footer";
import { CatsRow } from "@/components/landing/cats-row";
import { Closing } from "@/components/common/closing";
import { JinxStrip } from "@/components/landing/jinx-strip";
import { Extras } from "@/components/landing/extras";
import { Hero } from "@/components/landing/hero";
import { OpenedRow } from "@/components/landing/opened-row";
import {
  PicturesPanel,
  PlanPanel,
  ProofPanel,
} from "@/components/landing/panels";
import { PrivacySection } from "@/components/landing/privacy";
import { RECORDED_IDEA, RECORDED_OTHERS } from "@/components/landing/recording";
import { SectionTitle } from "@/components/common/section-title";
import { Steps, type LandingStep } from "@/components/landing/steps";
import { BRAND, PROMISE } from "@/lib/brand";
import { HOME } from "@/lib/next-path";
import { SITE_URL } from "@/lib/site-url";
import { getViewer } from "@/server/viewer";

const ABOUT = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: BRAND,
  url: SITE_URL,
  description: PROMISE,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

const STEPS: LandingStep[] = [
  {
    title: "Say it like you'd tell a friend",
    text: "One line is enough. Jinx works out what makes it your idea, then searches the way a customer would.",
    panel: <PlanPanel />,
  },
  {
    title: "It opens every site",
    text: "Each page is opened in a real browser, read and photographed. If one is dead, it says so.",
    panel: <PicturesPanel />,
  },
  {
    title: "You see the line that proves it",
    text: "Every match comes with the exact words from their page. If the words aren't there, it doesn't count.",
    panel: <ProofPanel />,
  },
];

export default async function LandingPage() {
  const { user } = await getViewer();
  if (user) redirect(HOME);

  return (
    <div className="bg-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT) }}
      />
      <main>
        <Hero />
        <OpenedRow />
        <div className="mx-auto max-w-[1180px] px-5">
          <section className="pt-24 md:pt-32">
            <SectionTitle
              title="What's a jinx?"
              text="It's what you shout when two people say the same thing at the same time. With ideas, the other person usually said it a while ago."
              mood="done"
              color="var(--eye)"
            />
            <JinxStrip idea={RECORDED_IDEA} others={RECORDED_OTHERS} />
          </section>
          <section className="pt-32 md:pt-36">
            <SectionTitle
              title="How it finds them"
              text="It searches, opens the pages and reads them while you watch."
              agent="scout"
              action={{ href: "/how-it-works", label: "How it works" }}
            />
            <Steps steps={STEPS} />
          </section>
          <section className="pt-32 md:pt-36">
            <SectionTitle
              title="Five cats, five jobs"
              text="Under each one is what it did on the check at the top of this page."
              agent="digger"
              color="var(--straw)"
            />
            <CatsRow />
          </section>
          <section className="pt-32 md:pt-36">
            <SectionTitle
              title="Then what?"
              text="You get an answer you can act on, and it keeps watching if you want it to."
              agent="judge"
              color="var(--claw)"
              action={{ href: "/ideas", label: "Open My ideas" }}
            />
            <Extras />
          </section>
        </div>
        <PrivacySection />
        <Closing title="So, has someone said it?" />
      </main>
      <SiteFooter />
    </div>
  );
}
