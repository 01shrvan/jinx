import { ArrowUpRight } from "lucide-react";
import type { Need } from "@/db/schema";
import type { CheckSite } from "@/lib/check-state";
import { cn } from "@/lib/utils";

const STAMPS = {
  same: { text: "Same thing", className: "bg-claw text-sheet -rotate-3" },
  part: { text: "Does part of it", className: "bg-straw text-ink rotate-2" },
  other: { text: "Something else", className: "bg-smoke text-ink" },
};

function Screenshot({
  site,
  imageBase,
}: {
  site: CheckSite;
  imageBase: string;
}) {
  if (site.screenshot) {
    return (
      <img
        src={`${imageBase}/${site.screenshot}`}
        alt={`Homepage of ${site.name}`}
        width={1200}
        height={800}
        className="size-full animate-in object-cover object-top duration-500 fade-in"
      />
    );
  }
  return (
    <div className="grid size-full place-items-center halftone p-4 text-center text-pencil">
      <span className="bg-sheet px-2 py-1 font-mono text-[13px] text-ink">
        {site.note ?? `Opening ${site.host}`}
      </span>
    </div>
  );
}

export function SiteCard({
  site,
  needs,
  imageBase = "/api/screenshots",
}: {
  site: CheckSite;
  needs: Need[];
  imageBase?: string;
}) {
  const stamp = site.match ? STAMPS[site.match] : null;

  return (
    <article className="relative flex h-full flex-col border-2 border-ink bg-sheet">
      <a
        href={site.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="group block"
      >
        <div className="aspect-[3/2] overflow-hidden border-b-2 border-ink bg-smoke">
          <Screenshot site={site} imageBase={imageBase} />
        </div>
        <div className="px-4 pt-4">
          <h3 className="flex items-start justify-between gap-2 text-[17px] leading-tight font-medium">
            <span className="min-w-0 break-words group-hover:underline">
              {site.name}
            </span>
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-pencil" />
          </h3>
          <p className="mt-1 truncate text-[13px] text-pencil">{site.host}</p>
        </div>
      </a>

      {stamp && (
        <span
          className={cn(
            "absolute top-3 left-3 animate-in border-2 border-ink px-2.5 pt-1 pb-0.5 font-poster text-base leading-none font-medium panel-shadow duration-300 zoom-in-150",
            stamp.className,
          )}
        >
          {stamp.text}
        </span>
      )}

      <div className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">
        {site.why && <p className="text-[15px] leading-snug">{site.why}</p>}
        {site.proofs.length > 0 && (
          <ul className="grid gap-2.5">
            {site.proofs.map((proof) => (
              <li key={proof.need} className="border-l-3 border-moss pl-3">
                <q className="font-mono text-[13px] leading-snug">
                  {proof.quote}
                </q>
                <p className="mt-0.5 text-xs text-pencil">
                  {needs.find((need) => need.id === proof.need)?.text}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-auto pt-1 text-xs text-pencil">{site.source}</p>
      </div>
    </article>
  );
}
