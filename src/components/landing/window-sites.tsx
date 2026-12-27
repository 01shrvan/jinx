import type { CheckSite } from "@/lib/check-state";
import { cn } from "@/lib/utils";
import { RECORDED_IMAGES } from "./recording";

const STAMPS = {
  same: { text: "Same thing", className: "bg-claw text-sheet" },
  part: { text: "Does part of it", className: "bg-straw text-ink" },
};

function rank(site: CheckSite): number {
  if (site.match === "same") return 0;
  if (site.match === "part") return 1;
  return site.state === "open" ? 2 : 3;
}

function WindowSite({ site }: { site: CheckSite }) {
  const stamp =
    site.match === "same" || site.match === "part" ? STAMPS[site.match] : null;

  return (
    <li className="relative overflow-hidden rounded-xl border border-sheet/14 night-raised">
      <div className="aspect-[3/2] border-b border-sheet/14 bg-ink/50">
        {site.screenshot ? (
          <img
            src={`${RECORDED_IMAGES}/${site.screenshot}`}
            alt=""
            className="size-full animate-in object-cover object-top duration-500 fade-in"
          />
        ) : (
          <div className="grid size-full place-items-center halftone text-sheet/25">
            <span className="rounded-md bg-ink px-2.5 py-1 text-[13px] text-sheet/75">
              Opening {site.host}
            </span>
          </div>
        )}
      </div>
      {stamp && (
        <span
          className={cn(
            "absolute top-3 left-3 animate-in rounded-md px-2.5 py-1.5 text-[13px] leading-none font-medium shadow-lg duration-300 zoom-in-150",
            stamp.className,
          )}
        >
          {stamp.text}
        </span>
      )}
      <div className="p-4">
        <p className="truncate font-medium">{site.name}</p>
        <p className="truncate text-[13px] text-sheet/50">{site.host}</p>
        {site.why && (
          <p className="mt-3 text-[15px] leading-snug text-sheet/85">
            {site.why}
          </p>
        )}
      </div>
    </li>
  );
}

export function WindowSites({ sites }: { sites: CheckSite[] }) {
  const shown = sites
    .filter((site) => site.match !== "other")
    .filter((site) => site.state === "open" || site.state === "opening")
    .sort((a, b) => rank(a) - rank(b) || a.position - b.position);

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((site) => (
        <WindowSite key={site.key} site={site} />
      ))}
    </ul>
  );
}
