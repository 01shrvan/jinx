import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CheckActions } from "@/components/check/check-actions";
import { CheckView } from "@/components/check/check-view";
import { findOwnCheck, loadCheckState } from "@/server/checks";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Your check",
  robots: { index: false },
};

export default async function CheckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();

  const viewer = await getViewer();
  const own = await findOwnCheck(id.data, viewer);
  if (!own) notFound();

  const { check, idea } = own;
  const { state, lastSeq } = await loadCheckState(check.id);

  return (
    <CheckView
      key={check.id}
      checkId={check.id}
      idea={idea.text}
      initial={state}
      lastSeq={lastSeq}
      actions={
        <CheckActions
          checkId={check.id}
          ideaId={idea.id}
          signedIn={viewer.user !== null}
          saved={idea.saved}
          watching={idea.watching}
          shareToken={check.shareToken}
        />
      }
    />
  );
}
