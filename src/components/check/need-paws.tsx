import { PawIcon } from "@/components/common/icons";
import type { Need } from "@/db/schema";
import type { CheckSite } from "@/lib/check-state";
import { cn } from "@/lib/utils";

function describe(need: Need, count: number, total: number): string {
  const how =
    count === 0 ? "Nobody we opened says this" : `${count} of ${total}`;
  return need.core ? `${how}, must have` : how;
}

export function NeedPaws({
  needs,
  sites,
  picked,
  onPick,
}: {
  needs: Need[];
  sites: CheckSite[];
  picked: CheckSite | undefined;
  onPick: (index: number) => void;
}) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {needs.map((need) => {
        const says = sites.map((site) =>
          site.proofs.some((proof) => proof.need === need.id),
        );
        const count = says.filter(Boolean).length;
        return (
          <li
            key={need.id}
            className="grid gap-x-10 gap-y-3 py-5 md:grid-cols-[1fr_auto] md:items-center"
          >
            <div>
              <p className="text-lg leading-snug font-medium md:text-xl">
                {need.text}
              </p>
              <p className="mt-1 text-sm text-whisper">
                {describe(need, count, sites.length)}
              </p>
            </div>
            <div className="-mx-1 flex flex-wrap">
              {sites.map((site, index) => (
                <button
                  key={site.key}
                  type="button"
                  title={site.name}
                  aria-label={`${site.name}, ${says[index] ? "says this" : "doesn't say this"}`}
                  onClick={() => onPick(index)}
                  className={cn(
                    "grid size-7.5 place-items-center transition duration-300 ease-settle hover:-translate-y-1 hover:scale-125",
                    says[index] ? "text-spark" : "text-words/18",
                    site === picked && "scale-130",
                  )}
                >
                  <PawIcon className="size-5" />
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
