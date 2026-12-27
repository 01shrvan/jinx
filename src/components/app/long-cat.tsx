"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Ears, Eyes, Tail } from "@/components/common/cat-body";
import { PlusIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { LookAround } from "@/components/common/look-around";
import { UserCat } from "@/components/common/user-cat";
import { BRAND } from "@/lib/brand";
import type { IdeaItem, NewRival } from "@/lib/idea-item";
import { HOME } from "@/lib/next-path";
import { type PanelName, useCatPanel } from "@/lib/use-cat-panel";
import { cn } from "@/lib/utils";
import { AccountPanel } from "./account-panel";
import { IdeasPanel } from "./ideas-panel";
import { Stretch } from "./stretch";
import { ThemesPanel } from "./themes-panel";

const ROOM_BETWEEN = 58;
const PILL =
  "rounded-full px-3.5 py-2 text-words/75 transition-colors hover:bg-wash hover:text-words max-sm:px-2.5";

export type Account = { id: string; email: string } | null;

function Paws({ isOut }: { isOut: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-x-12 top-[calc(100%-18px)] flex justify-between transition-transform duration-500 ease-settle",
        !isOut && "-translate-y-4",
      )}
    >
      {["left", "right"].map((side) => (
        <svg key={side} viewBox="0 0 60 34" className="h-8 w-14">
          <path
            d="M2 0h56v16a16 16 0 0 1-16 16H18A16 16 0 0 1 2 16z"
            fill="var(--ink)"
          />
          <path
            d="M22 31V20M38 31V20"
            stroke="var(--graphite)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

export function LongCat({
  account,
  ideas,
  rivals,
  allowance,
}: {
  account: Account;
  ideas: IdeaItem[];
  rivals: NewRival[];
  allowance: string;
}) {
  const pathname = usePathname();
  const { panel, setPanel } = useCatPanel();
  const [lastPanel, setLastPanel] = useState<PanelName>("ideas");
  const headRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const [restWidth, setRestWidth] = useState<number | null>(null);
  const isOpen = panel !== null;
  const shown = panel ?? lastPanel;

  useEffect(() => {
    if (panel) setLastPanel(panel);
  }, [panel]);

  useEffect(() => {
    const parts = [headRef.current, backRef.current].filter((part) => !!part);
    const observer = new ResizeObserver(() => {
      const wide = parts.reduce((sum, part) => sum + part.offsetWidth, 0);
      setRestWidth(wide + ROOM_BETWEEN);
    });
    for (const part of parts) observer.observe(part);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) setPanel(null);
      if (event.key !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      setPanel("ideas");
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  const toggle = (name: PanelName) => ({
    type: "button" as const,
    "aria-expanded": panel === name,
    onClick: () => setPanel(panel === name ? null : name),
  });

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setPanel(null)}
        className={cn(
          "fixed inset-0 z-30 bg-room/85 transition-opacity duration-500",
          !isOpen && "pointer-events-none opacity-0",
        )}
      />
      <header className="pointer-events-none fixed inset-x-0 top-6 z-40 flex justify-center px-3">
        <LookAround
          data-cat=""
          className="pointer-events-auto relative themed text-words sticker"
        >
          <Ears />
          <Tail />
          <Paws isOut={isOpen} />
          <div
            style={{
              width: isOpen
                ? "min(720px, calc(100vw - 24px))"
                : restWidth
                  ? `min(${restWidth}px, calc(100vw - 24px))`
                  : undefined,
            }}
            className="relative max-w-[calc(100vw-24px)] overflow-hidden rounded-[28px] bg-ink transition-[width] duration-500 ease-settle"
          >
            <nav className="flex h-14 items-center justify-between gap-8 pr-2 pl-4.5 text-[15px] whitespace-nowrap max-sm:gap-0 max-sm:pl-4">
              <div ref={headRef}>
                <Link
                  href={account ? HOME : "/"}
                  aria-label={`${BRAND} home`}
                  className="flex items-center gap-3"
                >
                  <Eyes />
                  <span className="font-poster text-[22px] font-semibold tracking-[-0.02em] max-[420px]:sr-only">
                    {BRAND}
                  </span>
                </Link>
              </div>
              <div
                ref={backRef}
                className="flex items-center gap-1 max-sm:gap-0"
              >
                <button
                  {...toggle("ideas")}
                  className={cn(
                    PILL,
                    "flex items-center gap-2",
                    panel === "ideas" && "bg-wash text-words",
                  )}
                >
                  My ideas
                  {rivals.length > 0 && (
                    <span className="rounded-full bg-spark px-1.5 text-xs leading-5 text-on-spark tabular-nums">
                      {rivals.length}
                    </span>
                  )}
                </button>
                <button
                  {...toggle("themes")}
                  className={cn(
                    PILL,
                    panel === "themes" && "bg-wash text-words",
                  )}
                >
                  Themes
                </button>
                {pathname !== HOME && (
                  <Link
                    href={HOME}
                    aria-label="Check a new idea"
                    className="ml-1 flex h-10 items-center gap-2 rounded-full bg-spark px-4 font-medium text-on-spark transition duration-200 hover:opacity-85 active:scale-[0.97] max-sm:size-9.5 max-sm:justify-center max-sm:p-0"
                  >
                    <PlusIcon />
                    <span className="max-sm:hidden">New check</span>
                  </Link>
                )}
                {account ? (
                  <button
                    {...toggle("account")}
                    aria-label="Your account"
                    className="ml-1.5 rounded-full border-2 border-spark transition-transform duration-300 ease-settle hover:scale-108"
                  >
                    <UserCat
                      seed={account.id}
                      className="size-8.5 rounded-full"
                    />
                  </button>
                ) : (
                  <Link href="/sign-in" className={PILL}>
                    Sign in
                  </Link>
                )}
              </div>
            </nav>
            <Stretch isOpen={isOpen}>
              {shown === "ideas" && (
                <IdeasPanel
                  key={String(isOpen)}
                  ideas={ideas}
                  rivals={rivals}
                  allowance={allowance}
                  signedIn={account !== null}
                />
              )}
              {shown === "themes" && <ThemesPanel />}
              {shown === "account" && account && (
                <AccountPanel email={account.email} />
              )}
            </Stretch>
          </div>
        </LookAround>
      </header>
    </>
  );
}
