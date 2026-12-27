import { OutsideIcon } from "@/components/common/icons";
import type { Need } from "@/db/schema";
import type { CheckSite } from "@/lib/check-state";
import { cn } from "@/lib/utils";

const STAMPS = {
  same: { text: "Same thing", className: "bg-spark text-on-spark" },
  part: { text: "Does part of it", className: "bg-words text-room" },
  other: { text: "Something else", className: "bg-box text-words" },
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
        className="size-full animate-in object-cover object-top transition-transform duration-500 ease-settle fade-in group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <div className="grid size-full place-items-center halftone p-4 text-center text-line">
      <span className="rounded bg-box px-2 py-1 text-[13px] text-whisper">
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
    <article className="relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-box">
      <a
        href={site.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="group block"
      >
        <div className="aspect-[3/2] overflow-hidden border-b border-line bg-wash">
          <Screenshot site={site} imageBase={imageBase} />
        </div>
        <div className="px-4 pt-4">
          <h3 className="flex items-start justify-between gap-2 text-base leading-tight font-medium">
            <span className="min-w-0 break-words group-hover:underline">
              {site.name}
            </span>
            <OutsideIcon className="mt-0.5 size-3.5 shrink-0 text-whisper" />
          </h3>
          <p className="mt-1 truncate text-[13px] text-whisper">{site.host}</p>
        </div>
      </a>

      {stamp && (
        <span
          className={cn(
            "absolute top-3 left-3 animate-in rounded px-2 py-1 text-[13px] leading-none font-medium shadow-md duration-300 zoom-in-150",
            stamp.className,
          )}
        >
          {stamp.text}
        </span>
      )}

      <div className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">
        {site.why && <p className="text-sm leading-snug">{site.why}</p>}
        {site.proofs.length > 0 && (
          <ul className="grid gap-3">
            {site.proofs.map((proof) => (
              <li key={proof.need} className="border-l-2 border-spark pl-3">
                <q className="text-[13px] leading-snug">{proof.quote}</q>
                <p className="mt-0.5 text-xs text-whisper">
                  {needs.find((need) => need.id === proof.need)?.text}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-auto pt-1 text-xs text-whisper">{site.source}</p>
      </div>
    </article>
  );
}
