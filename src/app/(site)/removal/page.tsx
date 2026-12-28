import type { Metadata } from "next";
import { RemovalForm } from "@/components/account/removal-form";
import { SiteCard } from "@/components/check/site-card";
import { SlantedPair } from "@/components/common/comic";
import { PageShell } from "@/components/common/page-shell";
import {
  KNOWN_RIVALS,
  RECORDED_CHECK,
  RECORDED_IMAGES,
} from "@/components/landing/recording";

export const metadata: Metadata = {
  title: "Remove my site",
  description:
    "Is your site in a shared Jinx check? Ask us to take its picture and quotes down.",
};

export default function RemovalPage() {
  const example = KNOWN_RIVALS[0];

  return (
    <PageShell
      title="Remove my site"
      text="Shared checks show a picture of a site's homepage and a few short quotes with a link. If one of them is yours and you don't want it there, tell us."
    >
      <SlantedPair
        className="mt-14"
        rightColor="var(--moss-pale)"
        left={
          <div className="p-6 md:p-9">
            <RemovalForm />
          </div>
        }
        right={
          <div className="p-6 md:p-9">
            <h2 className="mb-6 font-poster text-2xl font-medium">
              This is what people see
            </h2>
            {example && (
              <div className="themed">
                <SiteCard
                  site={example}
                  needs={RECORDED_CHECK.needs}
                  imageBase={RECORDED_IMAGES}
                />
              </div>
            )}
          </div>
        }
      />
    </PageShell>
  );
}
