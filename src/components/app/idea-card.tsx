import { SittingCat } from "@/components/common/cat";
import { EyeIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { describeIdea, type IdeaItem } from "@/lib/idea-item";
import { cn } from "@/lib/utils";
import { IdeaMenu } from "./idea-menu";
import { IdeaPills } from "./idea-pills";

const FAN = [
  "-rotate-10 -translate-x-[78%] group-hover:-translate-x-[92%] group-hover:-rotate-14",
  "-rotate-2 -translate-x-[58%] group-hover:-translate-y-2",
  "rotate-4 -translate-x-[40%] group-hover:-translate-y-2",
  "rotate-11 -translate-x-[21%] group-hover:-translate-x-[7%] group-hover:rotate-15",
];

function Pictures({ idea }: { idea: IdeaItem }) {
  const pictures = idea.rivals.flatMap((rival) => rival.picture ?? []);
  if (pictures.length === 0) {
    return (
      <SittingCat
        mood={idea.status === "running" ? "working" : "asleep"}
        className="mx-auto h-30 sticker"
      />
    );
  }

  const fan = pictures.length < 3 ? FAN.slice(1) : FAN;
  return pictures
    .slice(0, 4)
    .map((picture, index) => (
      <img
        key={picture}
        src={`/api/screenshots/${picture}`}
        alt=""
        loading="lazy"
        className={cn(
          "absolute top-3 left-1/2 aspect-[3/2] w-36 rounded-lg border-2 border-sheet bg-sheet object-cover object-top shadow-xl transition-transform duration-500 ease-settle",
          fan[index],
        )}
      />
    ));
}

export function IdeaCard({
  idea,
  signedIn,
}: {
  idea: IdeaItem;
  signedIn: boolean;
}) {
  return (
    <li className="group relative flex flex-col rounded-2xl border border-line bg-box p-5 transition-colors duration-300 hover:border-whisper has-focus-visible:border-whisper">
      <div className="relative h-32">
        <Pictures idea={idea} />
      </div>
      <Link
        href={`/check/${idea.checkId}`}
        className="mt-5 line-clamp-2 text-xl leading-snug font-medium tracking-tight break-words outline-none after:absolute after:inset-0 after:rounded-2xl"
      >
        {idea.text}
      </Link>
      <p className="mt-2 mb-5 line-clamp-2 text-sm leading-relaxed text-whisper">
        {idea.verdict ?? describeIdea(idea)}
      </p>
      <div className="mt-auto flex items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-whisper">
          <span>{idea.date}</span>
          {idea.watching && <EyeIcon aria-label="Watching" />}
          <IdeaPills idea={idea} />
        </div>
        <div className="relative z-10 -mr-2 -mb-2">
          <IdeaMenu idea={idea} signedIn={signedIn} />
        </div>
      </div>
    </li>
  );
}
