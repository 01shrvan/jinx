import type { Browser } from "playwright-core";
import type { Complaint, Match, Need, Proof, SiteState } from "../db/schema";
import type { Model } from "./model";

export type AgentName = "scout" | "digger" | "opener" | "judge" | "listener";

export type Site = {
  position: number;
  key: string;
  host: string;
  url: string;
  name: string;
  source: string;
  role?: "subject" | "named";
  state: SiteState;
  note?: string;
  screenshot?: string;
  readAt?: string;
  match?: Match;
  why?: string;
  proofs: Proof[];
  pages: { url: string; text: string }[];
};

export type StepEvent = {
  type: "step";
  agent: AgentName;
  id: string;
  text: string;
  done?: boolean;
  failed?: boolean;
  count?: number;
};

export type CheckEvent =
  | StepEvent
  | { type: "plan"; job: string; needs: Need[] }
  | { type: "site"; site: Omit<Site, "pages"> }
  | { type: "complaints"; complaints: Complaint[] }
  | { type: "verdict"; verdict: string; gap: string | null; seconds: number };

export type CheckResult = {
  needs: Need[];
  sites: Site[];
  verdict: string;
  gap: string | null;
  complaints: Complaint[];
  seconds: number;
};

export type CheckOptions = {
  model: Model;
  onEvent: (event: CheckEvent) => Promise<void> | void;
  saveScreenshot?: (image: Buffer) => Promise<string>;
  hiddenHosts?: string[];
  signal?: AbortSignal;
};

type StepExtras = Pick<StepEvent, "done" | "failed" | "count">;

export type Run = Pick<CheckOptions, "model" | "signal"> & {
  startedAt: number;
  idea: string;
  subject?: string;
  notice?: string;
  job: string;
  needs: Need[];
  sites: Site[];
  browser: Browser;
  searches: { asked: number; failed: number };
  send: CheckOptions["onEvent"];
  step: (
    agent: AgentName,
    id: string,
    text: string,
    more?: StepExtras,
  ) => Promise<void> | void;
};
