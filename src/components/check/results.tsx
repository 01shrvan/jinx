"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Complaint, Need } from "@/db/schema";
import type { CheckSite, CheckState } from "@/lib/check-state";
import { SiteCard } from "./site-card";

export type SiteFilter = "all" | "same" | "part";

const SETTLE = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;
const ORDER = { same: 0, part: 1 };

function isShown(site: CheckSite, only: SiteFilter): boolean {
  if (site.match === "other") return false;
  if (only !== "all" && site.match !== only) return false;
  return site.state === "opening" || site.state === "open";
}

function rank(site: CheckSite): number {
  if (site.match === "same" || site.match === "part") return ORDER[site.match];
  return site.state === "open" ? 2 : 3;
}

export function VerdictPanel({
  state,
  isNew,
}: {
  state: CheckState;
  isNew: boolean;
}) {
  const same = state.sites.filter((site) => site.match === "same").length;
  const part = state.sites.filter((site) => site.match === "part").length;

  return (
    <motion.div
      initial={isNew && { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ ...SETTLE, duration: 0.7 }}
      aria-live="polite"
    >
      <div className="pt-8">
        <section className="relative rounded-md bg-spark p-5 text-on-spark md:p-6">
          <h2 className="max-w-[36ch] text-xl leading-snug font-medium tracking-tight text-balance md:text-[28px] md:leading-tight">
            {state.verdict}
          </h2>
          <p className="mt-3 text-sm">
            {same} doing the same thing, {part} doing part of it. Checked in{" "}
            {state.seconds} seconds.
          </p>
        </section>
      </div>
    </motion.div>
  );
}

function countCovered(need: Need, sites: CheckSite[]): string {
  const covered = sites.filter(
    (site) =>
      site.match !== "other" &&
      site.proofs.some((proof) => proof.need === need.id),
  ).length;
  if (covered === 0) return "Not seen yet";
  return covered === 1 ? "On 1 site" : `On ${covered} sites`;
}

export function NeedsList({
  needs,
  sites,
}: {
  needs: Need[];
  sites: CheckSite[];
}) {
  return (
    <ul className="arrive divide-y divide-line rounded-md border border-line bg-box text-sm">
      {needs.map((need) => (
        <li
          key={need.id}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <span className="leading-snug">
            {need.text}
            {need.core && <span className="text-whisper"> (must have)</span>}
          </span>
          <span className="shrink-0 text-[13px] text-whisper">
            {countCovered(need, sites)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SiteWall({
  state,
  only,
}: {
  state: CheckState;
  only: SiteFilter;
}) {
  const shown = state.sites
    .filter((site) => isShown(site, only))
    .sort((a, b) => rank(a) - rank(b) || a.position - b.position);

  return (
    <div className="@container">
      <ul className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((site) => (
            <motion.li
              key={site.key}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={SETTLE}
            >
              <SiteCard site={site} needs={state.needs} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export function LeftOvers({ sites }: { sites: CheckSite[] }) {
  const other = sites.filter((site) => site.match === "other");
  const closed = sites.filter(
    (site) => site.state === "shut" || site.state === "gone",
  );
  const lists = [
    { title: "Opened, but not rivals", list: other },
    { title: "Couldn't be read", list: closed },
  ].filter(({ list }) => list.length > 0);
  if (lists.length === 0) return null;

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      {lists.map(({ title, list }) => (
        <section
          key={title}
          className="min-w-0 rounded-md border border-line bg-box p-4"
        >
          <h2 className="text-[15px] font-medium">{title}</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 text-sm">
            {list.map((site) => (
              <li key={site.key} className="flex justify-between gap-4">
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="truncate underline-offset-4 hover:underline"
                >
                  {site.name}
                </a>
                <span className="shrink-0 text-[13px] text-whisper">
                  {site.note ?? site.host}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Complaints({ complaints }: { complaints: Complaint[] }) {
  if (complaints.length === 0) return null;
  return (
    <section className="arrive">
      <h2 className="text-lg font-medium tracking-tight">
        Where they annoy people
      </h2>
      <p className="mt-1 mb-4 text-sm text-whisper">
        Copied from public comments and reviews. This is where you could do
        better.
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {complaints.map(({ quote, rival, source, url }) => (
          <li
            key={quote}
            className="rounded-md border border-line bg-box p-4 text-sm"
          >
            <q className="leading-relaxed">{quote}</q>
            <p className="mt-2 text-[13px] text-whisper">
              About {rival},{" "}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline underline-offset-4"
              >
                {source}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
