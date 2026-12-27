"use client";

import { Expand } from "@/components/common/expand";
import type { Complaint } from "@/db/schema";
import type { CheckSite } from "@/lib/check-state";
import { useOpen } from "@/lib/use-open";

export function Complaints({ complaints }: { complaints: Complaint[] }) {
  if (complaints.length === 0) return null;
  return (
    <section>
      <h2 className="text-2xl font-medium tracking-tight md:text-[32px]">
        Where they annoy people
      </h2>
      <p className="mt-2 text-[15px] text-whisper">
        Copied from public comments and reviews. This is where you could do
        better.
      </p>
      <ul className="mt-8 grid gap-x-14 gap-y-9 md:grid-cols-2">
        {complaints.map(({ quote, rival, source, url }) => (
          <li key={quote}>
            <q className="text-lg leading-snug">{quote}</q>
            <p className="mt-2.5 text-sm text-whisper">
              About {rival},{" "}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline underline-offset-4"
              >
                {source}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LeftOvers({ sites }: { sites: CheckSite[] }) {
  const [isOpen, setIsOpen] = useOpen("rest");
  const other = sites.filter((site) => site.match === "other");
  const closed = sites.filter(
    (site) => site.state === "shut" || site.state === "gone",
  );
  const lists = [
    { title: "Opened, but not rivals", list: other },
    { title: "Couldn't be read", list: closed },
  ].filter(({ list }) => list.length > 0);
  if (lists.length === 0) return null;

  return (
    <section>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="text-[15px] underline underline-offset-4"
      >
        {isOpen ? "Hide" : "Show"} the {other.length + closed.length} other
        sites we looked at
      </button>
      <Expand open={isOpen}>
        <div className="grid items-start gap-x-14 gap-y-8 pt-6 md:grid-cols-2">
          {lists.map(({ title, list }) => (
            <div key={title} className="min-w-0">
              <h3 className="text-[15px] font-medium">{title}</h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 text-sm">
                {list.map((site) => (
                  <li key={site.key} className="flex justify-between gap-4">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="truncate underline-offset-4 hover:underline"
                    >
                      {site.name}
                    </a>
                    <span className="shrink-0 text-[13px] text-whisper">
                      {site.note ?? site.host}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Expand>
    </section>
  );
}
