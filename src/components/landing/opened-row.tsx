import { RECORDED_CHECK, shortName } from "./recording";

const opened = RECORDED_CHECK.sites.filter(
  (site) => site.state === "open" && site.match !== "other",
);

export function OpenedRow() {
  return (
    <div className="overflow-hidden py-9">
      <div className="group -mx-4 -rotate-[1.2deg] border-y-2 border-ink bg-eye">
        <ul
          aria-label="Sites opened in the check above"
          className="flex w-max animate-[slide-left_60s_linear_infinite] py-3 group-hover:[animation-play-state:paused]"
        >
          {[...opened, ...opened].map((site, index) => {
            const isCopy = index >= opened.length;
            return (
              <li key={`${site.key}-${index}`} aria-hidden={isCopy}>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  tabIndex={isCopy ? -1 : undefined}
                  className="flex items-baseline gap-3 px-6 font-poster text-2xl font-semibold whitespace-nowrap hover:underline"
                >
                  {shortName(site.name)}
                  <span className="font-mono text-sm font-normal">
                    {site.match === "same" ? "same thing" : "part of it"}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
