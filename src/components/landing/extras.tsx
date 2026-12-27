"use client";

import { Bell, BellRing, Check, Copy } from "lucide-react";
import { useState } from "react";
import { ComplaintCard } from "@/components/common/complaint-card";
import { SlantedPair } from "@/components/common/comic";
import { offsetButton } from "@/components/common/offset-button";
import { Panel } from "@/components/common/panel";
import { Switch } from "@/components/ui/switch";
import { RECORDED_CHECK, RECORDED_IDEA } from "./recording";

const launches = RECORDED_CHECK.sites
  .filter((site) => site.source.startsWith("Launched"))
  .slice(0, 4);

function LaunchList() {
  return (
    <ul className="divide-y divide-hairline border-2 border-ink bg-sheet text-sm">
      {launches.map((site) => (
        <li key={site.key} className="px-4 py-3">
          <p className="truncate font-medium">{site.name}</p>
          <p className="mt-0.5 text-pencil">
            {site.source}
            {site.state === "gone" && `. ${site.note}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ComplaintList() {
  return (
    <ul className="grid gap-3">
      {RECORDED_CHECK.complaints.slice(0, 2).map((complaint) => (
        <ComplaintCard key={complaint.quote} complaint={complaint} />
      ))}
    </ul>
  );
}

function ShareCard() {
  const [isShared, setIsShared] = useState(false);
  return (
    <div className="border-2 border-ink bg-sheet p-5">
      <label className="flex items-center justify-between gap-4 font-medium">
        Public link
        <Switch checked={isShared} onCheckedChange={setIsShared} />
      </label>
      <p className="mt-3 border-t border-hairline pt-3 text-sm leading-snug text-pencil">
        {isShared
          ? "Anyone with the link can see the idea, the sites and the quotes."
          : "Off. Only you can see this check."}
      </p>
    </div>
  );
}

function WatchCard() {
  const [isWatching, setIsWatching] = useState(false);
  return (
    <div className="border-2 border-ink bg-sheet p-5">
      <p className="leading-snug font-medium">{RECORDED_IDEA}</p>
      <p className="mt-2 mb-5 text-sm text-pencil">
        {isWatching ? "Next check in 7 days" : "Checked once"}
      </p>
      <button
        type="button"
        aria-pressed={isWatching}
        onClick={() => setIsWatching(!isWatching)}
        className={offsetButton({
          size: "small",
          tone: isWatching ? "green" : "light",
        })}
      >
        {isWatching ? (
          <BellRing className="size-4" />
        ) : (
          <Bell className="size-4" />
        )}
        {isWatching ? "Watching" : "Tell me about new ones"}
      </button>
    </div>
  );
}

function VerdictCard() {
  const [isCopied, setIsCopied] = useState(false);
  const verdict = RECORDED_CHECK.verdict ?? "";

  async function copy() {
    await navigator.clipboard.writeText(verdict);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1600);
  }

  return (
    <div className="bg-ink p-6 text-sheet">
      <p className="font-poster text-2xl leading-tight font-medium text-balance">
        {verdict}
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-5 flex items-center gap-2 text-sm text-sheet/70 transition-colors hover:text-sheet"
      >
        {isCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {isCopied ? "Copied" : "Copy this"}
      </button>
    </div>
  );
}

export function Extras() {
  return (
    <div className="mt-14 grid gap-4">
      <SlantedPair
        left={
          <Panel
            title="A straight answer"
            text="One sentence on how taken the idea is, written after every site has been compared."
          >
            <VerdictCard />
          </Panel>
        }
        right={
          <Panel
            alignRight
            title="What annoys their users"
            text="Real complaints from Hacker News and app reviews. This is where you could do better."
          >
            <ComplaintList />
          </Panel>
        }
      />
      <SlantedPair
        leansRight
        left={
          <Panel
            title="Launches you missed"
            text="It goes back through Hacker News for people who launched this before. If one has shut down since, you see that too."
          >
            <LaunchList />
          </Panel>
        }
        right={
          <Panel
            alignRight
            title="You decide who sees it"
            text="Turn on a link to show a friend. Turn it off and the page is gone."
          >
            <ShareCard />
          </Panel>
        }
      />
      <div className="relative grid reveal items-end gap-8 border-2 border-ink bg-moss-pale p-6 md:grid-cols-[1fr_380px] md:p-9">
        <div>
          <h3 className="font-poster text-3xl leading-tight font-medium md:text-4xl">
            It keeps looking after you leave
          </h3>
          <p className="mt-3 max-w-[46ch] text-lg leading-snug text-graphite">
            Save an idea to your account and it gets checked again every week.
            Anything new is marked in My ideas.
          </p>
        </div>
        <WatchCard />
      </div>
    </div>
  );
}
