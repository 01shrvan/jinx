import type { Address } from "./address";
import { findTypedAddresses, nameFromHost } from "./names";
import type { Opener } from "./opener";
import type { Plan, Scout } from "./scout";
import type { Run, Site } from "./types";

const PAGE_TEXT_FOR_PLAN = 3_000;

function firstOpen(opener: Opener): Site | null {
  return opener.sites.find((site) => site.pages.length > 0) ?? null;
}

function describeProblem(address: Address, opener: Opener): string {
  const site = opener.sites.find(({ key }) => key === address.key);
  const reason = site?.note ?? "it doesn't open";
  const lowered = reason.charAt(0).toLowerCase() + reason.slice(1);
  return `We couldn't read ${address.host} (${lowered}).`;
}

async function openTyped(
  run: Run,
  scout: Scout,
  opener: Opener,
  names: string[],
): Promise<Site | null> {
  const typed = findTypedAddresses(run.idea);
  for (const address of await scout.typedAddresses()) {
    await scout.addTyped(address);
  }
  await opener.waitForAll();
  const site = firstOpen(opener);
  if (site) return site;

  const wanted =
    names.length > 0 ? names : typed.map(({ host }) => nameFromHost(host));
  for (const name of wanted.slice(0, 3)) await scout.addNamed(name);
  await opener.waitForAll();
  const lookalike = firstOpen(opener);

  const [first] = typed;
  if (first) {
    const problem = describeProblem(first, opener);
    run.notice = lookalike
      ? `${problem} We used ${lookalike.host} instead.`
      : `${problem} Paste the address that works, or say what it does.`;
  }
  return lookalike;
}

export async function planFor(
  run: Run,
  scout: Scout,
  opener: Opener,
): Promise<Plan | null> {
  const hasAddress = findTypedAddresses(run.idea).length > 0;
  const plan = hasAddress ? null : await scout.plan();
  const isIdea = plan?.kind === "idea";
  if (plan && plan.kind !== "product" && !(isIdea && plan.needsReading)) {
    return plan;
  }

  const site = await openTyped(run, scout, opener, plan?.named ?? []);
  if (!site) return isIdea ? plan : null;

  const text = site.pages[0]?.text.slice(0, PAGE_TEXT_FOR_PLAN) ?? "";
  const informed = await scout.plan(`${site.name}: ${text}`);
  if (informed.kind === "product") {
    run.subject = site.name;
    await opener.markSubject(site);
  }
  return informed;
}
