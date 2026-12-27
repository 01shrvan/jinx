import { cn } from "@/lib/utils";
import { KNOWN_RIVALS, RECORDED_IMAGES, shortName } from "./recording";

const PLACES = [
  "left-[calc(50%-780px)] top-6 -rotate-12",
  "left-[calc(50%-700px)] top-44 rotate-3",
  "left-[calc(50%-790px)] top-80 -rotate-6",
  "left-[calc(50%+500px)] top-8 rotate-10",
  "left-[calc(50%+430px)] top-48 -rotate-4",
  "left-[calc(50%+520px)] top-80 rotate-6",
];

export function SiteFan() {
  return (
    <ul className="absolute inset-0 max-lg:hidden">
      {KNOWN_RIVALS.slice(0, PLACES.length).map((site, index) => (
        <li
          key={site.key}
          className={cn(
            "absolute w-[270px] transition-transform duration-300 ease-settle hover:z-10 hover:scale-105 hover:rotate-0",
            PLACES[index],
          )}
        >
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="block animate-in border-2 border-ink bg-sheet text-ink shadow-[-5px_5px_0_0_var(--ink)] duration-700 ease-settle fill-mode-both zoom-in-50 fade-in"
            style={{ animationDelay: `${500 + index * 90}ms` }}
          >
            <img
              src={`${RECORDED_IMAGES}/${site.screenshot}`}
              alt=""
              width={640}
              height={427}
              className="aspect-[3/2] w-full border-b-2 border-ink object-cover object-top"
            />
            <span className="flex justify-between gap-3 px-3 py-2 text-sm">
              {shortName(site.name)}
              <span className="truncate text-pencil">{site.host}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
