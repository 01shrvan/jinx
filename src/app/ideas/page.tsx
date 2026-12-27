import type { Metadata } from "next";
import Link from "next/link";
import { SittingCat } from "@/components/common/cat";
import { IdeaForm } from "@/components/common/idea-form";
import { IdeaRow } from "@/components/ideas/idea-row";
import { offsetButton } from "@/components/common/offset-button";
import { PageShell } from "@/components/common/page-shell";
import { markAlertsSeen } from "@/server/actions";
import { countMatches, listIdeas, listUnseenAlerts } from "@/server/checks";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = { title: "My ideas" };

const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
}).format;

function NewRivals({
  alerts,
}: {
  alerts: Awaited<ReturnType<typeof listUnseenAlerts>>;
}) {
  return (
    <section className="mt-10 border-2 border-ink bg-straw-pale p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-poster text-2xl font-medium">
          New since you last looked
        </h2>
        <form action={markAlertsSeen}>
          <button type="submit" className={offsetButton({ size: "small" })}>
            Mark as seen
          </button>
        </form>
      </div>
      <ul className="mt-5 grid gap-4">
        {alerts.map(({ alert, idea }) => (
          <li key={alert.id} className="border-t border-ink/20 pt-4">
            <a
              href={alert.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium underline underline-offset-4"
            >
              {alert.name}
            </a>
            <span className="text-graphite"> for {idea}</span>
            {alert.quote && <q className="mt-1 block">{alert.quote}</q>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function NoIdeas() {
  return (
    <section className="mt-10 grid items-end gap-8 overflow-hidden border-2 border-ink bg-moss-pale p-6 pb-0 md:grid-cols-[1fr_200px] md:p-10 md:pb-0">
      <div className="min-w-0 pb-8 md:pb-10">
        <h2 className="mb-6 font-poster text-2xl font-medium">
          Nothing here yet. Got one?
        </h2>
        <IdeaForm className="[&>p]:text-left" />
      </div>
      <SittingCat mood="working" className="h-52 justify-self-end" />
    </section>
  );
}

export default async function IdeasPage() {
  const viewer = await getViewer();
  const [rows, alerts] = await Promise.all([
    listIdeas(viewer),
    listUnseenAlerts(viewer),
  ]);
  const matches = await countMatches(rows.map((row) => row.check.id));
  const signedIn = viewer.user !== null;

  return (
    <PageShell
      title="My ideas"
      text={
        signedIn
          ? "Watched ideas are checked again every week."
          : "These are only on this browser. Sign in to keep them and have them checked every week."
      }
      action={
        !signedIn && (
          <Link
            href="/sign-in?next=/ideas"
            className={offsetButton({ tone: "dark" })}
          >
            Sign in
          </Link>
        )
      }
    >
      {alerts.length > 0 && <NewRivals alerts={alerts} />}
      {rows.length === 0 ? (
        <NoIdeas />
      ) : (
        <ul className="mt-10 divide-y-2 divide-ink border-2 border-ink">
          {rows.map(({ idea, check }) => (
            <IdeaRow
              key={idea.id}
              signedIn={signedIn}
              idea={{
                id: idea.id,
                text: idea.text,
                watching: idea.watching,
                checkId: check.id,
                status: check.status,
                date: formatDate(check.createdAt),
                same: matches.get(check.id)?.same ?? 0,
                part: matches.get(check.id)?.part ?? 0,
              }}
            />
          ))}
        </ul>
      )}
    </PageShell>
  );
}
