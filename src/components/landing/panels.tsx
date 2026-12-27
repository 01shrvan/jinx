import { LensIcon } from "@/components/common/icons";
import type { CheckSite } from "@/lib/check-state";
import {
  KNOWN_RIVALS,
  RECORDED_CHECK,
  RECORDED_IDEA,
  RECORDED_IMAGES,
  shortName,
} from "./recording";

const searches = RECORDED_CHECK.steps
  .filter((step) => step.agent === "scout" && step.id.startsWith("web-"))
  .map((step) => step.text)
  .slice(0, 5);

const known = new Set(KNOWN_RIVALS.map((site) => site.key));
const pictured = [
  ...KNOWN_RIVALS,
  ...RECORDED_CHECK.sites.filter(
    (site) =>
      site.screenshot &&
      site.match !== "other" &&
      site.host !== "github.com" &&
      !known.has(site.key),
  ),
];
const closest = RECORDED_CHECK.sites.find((site) => site.match === "same");

function Picture({ site }: { site: CheckSite }) {
  return (
    <img
      src={`${RECORDED_IMAGES}/${site.screenshot}`}
      alt={`Homepage of ${site.name}`}
      width={640}
      height={427}
      loading="lazy"
      className="aspect-[3/2] w-full object-cover object-top"
    />
  );
}

export function PlanPanel() {
  return (
    <div className="p-6 md:p-9">
      <p className="font-poster text-2xl leading-tight font-medium">
        {RECORDED_IDEA}
      </p>
      <p className="mt-8 text-sm text-pencil">What makes it this idea</p>
      <ol className="mt-3 divide-y divide-hairline border-y border-hairline">
        {RECORDED_CHECK.needs.map((need) => (
          <li key={need.id} className="flex gap-4 py-3 leading-snug">
            <span className="w-4 text-pencil tabular-nums">{need.id}</span>
            {need.text}
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-pencil">What it searched for</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {searches.map((search) => (
          <li
            key={search}
            className="flex items-center gap-2 rounded-full bg-smoke px-3 py-1.5 text-sm"
          >
            <LensIcon className="size-3.5 text-pencil" /> {search}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PicturesPanel() {
  return (
    <ul className="grid grid-cols-2 gap-4 p-6 md:grid-cols-3 md:p-9">
      {pictured.slice(0, 9).map((site) => (
        <li key={site.key} className="min-w-0">
          <div className="overflow-hidden border border-ink">
            <Picture site={site} />
          </div>
          <p className="mt-2 truncate text-sm">{shortName(site.name)}</p>
          <p className="truncate text-xs text-pencil">{site.host}</p>
        </li>
      ))}
    </ul>
  );
}

export function ProofPanel() {
  if (!closest) return null;
  return (
    <div className="grid gap-7 p-6 md:grid-cols-[0.8fr_1fr] md:p-9">
      <div>
        <div className="overflow-hidden border border-ink">
          <Picture site={closest} />
        </div>
        <p className="mt-3 font-medium">{closest.name}</p>
        <p className="mt-1 text-sm leading-snug text-pencil">{closest.why}</p>
      </div>
      <ul className="grid content-start gap-5">
        {closest.proofs.map((proof) => (
          <li key={proof.need}>
            <p className="text-sm leading-snug text-pencil">
              {
                RECORDED_CHECK.needs.find((need) => need.id === proof.need)
                  ?.text
              }
            </p>
            <q className="mt-1.5 bg-eye/60 box-decoration-clone px-1 leading-relaxed">
              {proof.quote}
            </q>
          </li>
        ))}
      </ul>
    </div>
  );
}
