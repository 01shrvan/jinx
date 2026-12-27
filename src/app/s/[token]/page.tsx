import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckView } from "@/components/check/check-view";
import { offsetButton } from "@/components/common/offset-button";
import {
  findSharedCheck,
  hideRemovedSites,
  loadCheckState,
} from "@/server/checks";

export const metadata: Metadata = {
  title: "A shared check",
  robots: { index: false },
};

const formatDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "long",
  timeZone: "Asia/Kolkata",
}).format;

export default async function SharedCheckPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const shared = await findSharedCheck((await params).token);
  if (!shared) notFound();

  const { check, idea } = shared;
  const { state, lastSeq } = await loadCheckState(check.id);

  return (
    <CheckView
      checkId={check.id}
      idea={idea.text}
      initial={await hideRemovedSites(state)}
      lastSeq={lastSeq}
      note={`Checked on ${formatDate(check.finishedAt ?? check.createdAt)}. Sites change, so open them before you decide.`}
      actions={
        <Link href="/#idea" className={offsetButton({ tone: "dark" })}>
          Check your own idea
        </Link>
      }
    />
  );
}
