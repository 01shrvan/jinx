import type { Complaint, Need } from "@/db/schema";
import type { AgentName, CheckEvent } from "@/engine/check";

export type CheckSite = Extract<CheckEvent, { type: "site" }>["site"];

export type Step = {
  id: string;
  agent: AgentName;
  text: string;
  done?: boolean;
  failed?: boolean;
  count?: number;
};

export type CheckState = {
  job: string | null;
  needs: Need[];
  steps: Step[];
  sites: CheckSite[];
  complaints: Complaint[];
  verdict: string | null;
  gap: string | null;
  seconds: number | null;
  failed: boolean;
  problem?: string;
};

export type StoredEvent =
  CheckEvent | { type: "restart" } | { type: "failed"; problem?: string };

export const emptyCheck: CheckState = {
  job: null,
  needs: [],
  steps: [],
  sites: [],
  complaints: [],
  verdict: null,
  gap: null,
  seconds: null,
  failed: false,
};

function replaceOrAdd<T>(
  list: T[],
  item: T,
  isSame: (other: T) => boolean,
): T[] {
  return list.some(isSame)
    ? list.map((other) => (isSame(other) ? item : other))
    : [...list, item];
}

export function applyEvent(state: CheckState, event: StoredEvent): CheckState {
  switch (event.type) {
    case "restart":
      return emptyCheck;
    case "failed":
      return { ...state, failed: true, problem: event.problem };
    case "plan":
      return { ...state, job: event.job, needs: event.needs };
    case "step": {
      const { type: _type, ...step } = event;
      return {
        ...state,
        steps: replaceOrAdd(state.steps, step, (other) => other.id === step.id),
      };
    }
    case "site":
      return {
        ...state,
        sites: replaceOrAdd(
          state.sites,
          event.site,
          (other) => other.key === event.site.key,
        ),
      };
    case "complaints":
      return { ...state, complaints: event.complaints };
    case "verdict":
      return {
        ...state,
        verdict: event.verdict,
        gap: event.gap,
        seconds: event.seconds,
      };
    default:
      return state;
  }
}
