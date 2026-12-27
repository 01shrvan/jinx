"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { PlusIcon, TickIcon } from "@/components/common/icons";
import { Scene } from "@/components/theme/scene";
import { useTheme } from "@/components/theme/theme-provider";
import { THEMES, type ThemeName } from "@/lib/themes";
import { cn } from "@/lib/utils";

function Preview({
  name,
  picture,
}: {
  name: ThemeName;
  picture: string | null;
}) {
  if (name !== "yours") return <Scene name={name} pixel={1.5} isStill />;
  if (picture) {
    return <img src={picture} alt="" className="size-full object-cover" />;
  }
  return (
    <span className="grid size-full place-items-center bg-box">
      <PlusIcon className="size-7 transition-transform duration-500 ease-settle group-hover:rotate-90" />
    </span>
  );
}

export function ThemesPanel() {
  const { theme, picture, setTheme, addPicture } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  async function pickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      await addPicture(file);
    } catch {
      toast.error("That picture didn't open. Try a smaller JPG or PNG.");
    }
  }

  function pick(name: ThemeName) {
    if (name === "yours" && !picture) inputRef.current?.click();
    else setTheme(name);
  }

  return (
    <div className="px-4 pt-2 pb-7">
      <ul className="grid max-h-[62dvh] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
        {THEMES.map(({ name, title }) => {
          const isCurrent = theme === name;
          return (
            <li key={name} data-theme={name}>
              <button
                type="button"
                aria-pressed={isCurrent}
                onClick={() => pick(name)}
                className={cn(
                  "group block w-full overflow-hidden rounded-xl bg-page text-left text-sm text-words transition duration-300 ease-settle hover:-translate-y-0.5",
                  isCurrent && "ring-2 ring-spark",
                )}
              >
                <span className="block aspect-[16/10] overflow-hidden">
                  <span className="block size-full transition-transform duration-500 ease-settle group-hover:scale-105">
                    <Preview name={name} picture={picture} />
                  </span>
                </span>
                <span className="flex h-9 items-center justify-between px-3 text-[13px]">
                  {title}
                  {isCurrent && <TickIcon />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 px-1 text-[13px] text-whisper">
        Your own picture stays in this browser. It is never uploaded.{" "}
        {picture && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-words underline underline-offset-4"
          >
            Change picture
          </button>
        )}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="Choose a picture"
        onChange={pickFile}
        className="hidden"
      />
    </div>
  );
}
