import { appButton } from "@/components/common/app-button";
import { OutsideIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { SubmitButton } from "@/components/common/work-button";
import type { NewRival } from "@/lib/idea-item";
import { markAlertsSeen } from "@/server/actions";

export function NewRivals({ rivals }: { rivals: NewRival[] }) {
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {rivals.map((rival) => (
          <li
            key={rival.id}
            className="relative rounded-2xl border border-line bg-box p-5 transition-colors duration-300 hover:border-whisper"
          >
            <a
              href={rival.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-2.5 text-xl font-medium tracking-tight after:absolute after:inset-0"
            >
              {rival.name}
              <OutsideIcon className="size-4 text-whisper" />
            </a>
            {rival.quote && (
              <q className="mt-2 block leading-snug">{rival.quote}</q>
            )}
            <p className="mt-3 text-sm text-whisper">
              For{" "}
              <Link
                href={`/check/${rival.checkId}`}
                className="relative z-10 underline underline-offset-4 transition-colors hover:text-words"
              >
                {rival.idea}
              </Link>
            </p>
          </li>
        ))}
      </ul>
      <form action={markAlertsSeen} className="mt-8">
        <SubmitButton className={appButton()}>Mark all as seen</SubmitButton>
      </form>
    </>
  );
}
