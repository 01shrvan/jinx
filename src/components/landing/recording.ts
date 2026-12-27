import { applyEvent, emptyCheck, type StoredEvent } from "@/lib/check-state";
import recording from "./recording.json";

export const RECORDED_IDEA = recording.idea;
export const RECORDED_EVENTS = recording.events as StoredEvent[];
export const RECORDED_CHECK = RECORDED_EVENTS.reduce(applyEvent, emptyCheck);
export const RECORDED_IMAGES = "/landing";

const SHOWN_HOSTS = [
  "notta.ai",
  "tldv.io",
  "amie.so",
  "fellow.app",
  "tactiq.io",
  "speechmark.co",
];

export function shortName(name: string): string {
  return name.replace(/ ([–-] .*|Desktop App)$/, "");
}

const same = RECORDED_CHECK.sites.filter((site) => site.match === "same");

export const SAME_COUNT = same.length;
export const KNOWN_RIVALS = SHOWN_HOSTS.flatMap(
  (host) => same.find((site) => site.host === host) ?? [],
);

const named = KNOWN_RIVALS.slice(0, 2).map((site) => shortName(site.name));

export const RECORDED_OTHERS = `${named.join(", ")} and ${SAME_COUNT - named.length} others`;
