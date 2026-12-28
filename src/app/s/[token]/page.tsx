import type { Metadata } from "next";
import { Link } from "@/components/common/link";
import { notFound } from "next/navigation";
import { SharedBar } from "@/components/check/shared-bar";
import { CheckView } from "@/components/check/check-view";
import { shorten, summarise } from "@/lib/share-summary";
import {
  findSharedCheck,
  hideRemovedSites,
  loadCheckState,
} from "@/server/checks";

type SharedCheckProps = { params: Promise<{ token: string }> };

export async function generateMetadata({
  params,
}: SharedCheckProps): Promise<Metadata> {
  const shared = await findSharedCheck((await params).token);
  if (!shared) return { title: "Not found", robots: { index: false } };

  const { state } = await loadCheckState(shared.check.id);
  const { sites } = await hideRemovedSites(state);
  return {
    title: shorten(shared.idea.text, 60),
    description: `${summarise(sites)} See each site and the line that proves it.`,
    robots: { index: false },
  };
}

const formatDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "long",
  timeZone: "Asia/Kolkata",
}).format;

export default async function SharedCheckPage({ params }: SharedCheckProps) {
  const shared = await findSharedCheck((await params).token);
  if (!shared) notFound();

  const { check, idea } = shared;
  const { state, lastSeq } = await loadCheckState(check.id);

  return (
    <div className="min-h-dvh bg-room themed">
      <SharedBar />
      <CheckView
        checkId={check.id}
        idea={idea.text}
        initial={await hideRemovedSites(state)}
        lastSeq={lastSeq}
        note={`Checked on ${formatDate(check.finishedAt ?? check.createdAt)}. Sites change, so open them before you decide.`}
        footer={
          <p className="text-sm text-whisper">
            Is one of these your site?{" "}
            <Link href="/removal" className="underline underline-offset-4">
              Ask us to remove it
            </Link>
          </p>
        }
      />
    </div>
  );
}
