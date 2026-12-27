"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Complaint, Need } from "@/db/schema";
import type { CheckSite, CheckState } from "@/lib/check-state";
import { PeekingCat } from "@/components/common/cat";
import { ComplaintCard } from "@/components/common/complaint-card";
import { SiteCard } from "./site-card";

const ORDER = { same: 0, part: 1 } as const;

function isShown(site: CheckSite): boolean {
  if (site.match === "other") return false;
  return site.state === "opening" || site.state === "open";
}

function rank(site: CheckSite): number {
  if (site.match === "same" || site.match === "part") return ORDER[site.match];
  return site.state === "open" ? 2 : 3;
}

export function VerdictPanel({ state }: { state: CheckState }) {
  const same = state.sites.filter((site) => site.match === "same").length;
  const part = state.sites.filter((site) => site.match === "part").length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative mt-14 bg-ink px-6 py-8 text-sheet md:px-9"
      aria-live="polite"
    >
      <PeekingCat className="absolute right-8 bottom-full h-14" />
      <div className="absolute inset-y-0 right-0 w-1/3 halftone [mask-image:linear-gradient(to_left,black,transparent)] text-sheet/15" />
      <h2 className="relative max-w-[24ch] font-poster text-3xl leading-[1.05] font-medium tracking-[-0.02em] md:text-5xl">
        {state.verdict}
      </h2>
      <p className="relative mt-5 font-mono text-[15px] text-sheet/75">
        {same} doing the same thing, {part} doing part of it. Checked in{" "}
        {state.seconds} seconds.
      </p>
    </motion.section>
  );
}

export function NeedsList({
  needs,
  sites,
}: {
  needs: Need[];
  sites: CheckSite[];
}) {
  return (
    <ol className="divide-y-2 divide-ink border-2 border-ink">
      {needs.map((need) => {
        const covered = sites.filter(
          (site) =>
            site.match !== "other" &&
            site.proofs.some((proof) => proof.need === need.id),
        ).length;
        return (
          <li
            key={need.id}
            className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-3"
          >
            <span className="font-poster text-2xl leading-none font-medium">
              {need.id}
            </span>
            <span className="text-[15px] leading-snug">
              {need.text}
              {need.core && <span className="text-pencil"> (must have)</span>}
            </span>
            <span className="font-mono text-[13px] text-pencil">
              {covered > 0 ? `on ${covered} sites` : "not seen yet"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function SiteWall({
  state,
  imageBase,
}: {
  state: CheckState;
  imageBase?: string;
}) {
  const shown = state.sites
    .filter(isShown)
    .sort((a, b) => rank(a) - rank(b) || a.position - b.position);

  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {shown.map((site) => (
          <motion.li
            key={site.key}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <SiteCard site={site} needs={state.needs} imageBase={imageBase} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function LeftOvers({ sites }: { sites: CheckSite[] }) {
  const other = sites.filter((site) => site.match === "other");
  const closed = sites.filter(
    (site) => site.state === "shut" || site.state === "gone",
  );
  if (other.length + closed.length === 0) return null;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[
        { title: "Opened, but not rivals", list: other },
        { title: "Couldn't be read", list: closed },
      ].map(({ title, list }) =>
        list.length === 0 ? null : (
          <section key={title} className="border-2 border-ink p-5">
            <h2 className="font-poster text-2xl leading-none font-medium">
              {title}
            </h2>
            <ul className="mt-4 grid gap-2 text-sm">
              {list.map((site) => (
                <li key={site.key} className="flex justify-between gap-4">
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="truncate hover:underline"
                  >
                    {site.name}
                  </a>
                  <span className="shrink-0 font-mono text-[13px] text-pencil">
                    {site.note ?? site.host}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ),
      )}
    </div>
  );
}

export function Complaints({ complaints }: { complaints: Complaint[] }) {
  if (complaints.length === 0) return null;
  return (
    <section>
      <h2 className="font-poster text-3xl leading-none font-medium md:text-4xl">
        Where they annoy people
      </h2>
      <p className="mt-3 max-w-[52ch] font-mono text-[15px]">
        Copied from public comments and reviews. This is where you could do
        better.
      </p>
      <ul className="mt-6 grid gap-5 md:grid-cols-2">
        {complaints.map((complaint) => (
          <ComplaintCard key={complaint.quote} complaint={complaint} />
        ))}
      </ul>
    </section>
  );
}
