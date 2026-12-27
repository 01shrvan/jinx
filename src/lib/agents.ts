import type { AgentName } from "@/engine/check";

export type Agent = {
  name: AgentName;
  title: string;
  job: string;
  color: string;
};

export const AGENTS: Agent[] = [
  {
    name: "scout",
    title: "Scout",
    job: "Searches the web the way a customer would",
    color: "var(--moss)",
  },
  {
    name: "digger",
    title: "Digger",
    job: "Goes through old launches, code and list articles",
    color: "var(--straw)",
  },
  {
    name: "opener",
    title: "Opener",
    job: "Opens every site and takes a picture",
    color: "var(--eye)",
  },
  {
    name: "judge",
    title: "Judge",
    job: "Holds each site against your idea and finds the line",
    color: "var(--claw)",
  },
  {
    name: "listener",
    title: "Listener",
    job: "Reads what people complain about",
    color: "var(--moss-pale)",
  },
];
