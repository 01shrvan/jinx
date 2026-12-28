import Anthropic from "@anthropic-ai/sdk";
import { AI_SERVICES, type AiService } from "../../lib/ai-services";
import { ClaudeModel, openClaude } from "./claude";
import { OpenModel } from "./open";
import type { Model } from "./types";

const CHECK_TIME = 12_000;

type OpenService = {
  address: string;
  models: string[];
  fastModels: string[];
  tokensPerMinute?: number;
  takesEffort?: boolean;
};

const OPEN_SERVICES: Record<Exclude<AiService, "claude">, OpenService> = {
  gemini: {
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
    models: ["gemini-helium", "gemini-3.8-flash"],
    fastModels: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
    takesEffort: true,
  },
  groq: {
    address: "https://api.groq.com/openai/v1",
    models: ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"],
    fastModels: ["openai/gpt-oss-20b"],
    tokensPerMinute: 8_000,
  },
  openai: {
    address: "https://api.openai.com/v1",
    models: ["gpt-6.2-sol"],
    fastModels: ["gpt-6-luna"],
    takesEffort: true,
  },
};

export function createKeyModel(service: AiService, key: string): Model {
  if (service === "claude") return new ClaudeModel(key);
  const { address, ...settings } = OPEN_SERVICES[service];
  return new OpenModel({
    ...settings,
    address: `${address}/chat/completions`,
    key,
    owner: AI_SERVICES[service].name,
  });
}

export type KeyAnswer = "works" | "refused" | "unreachable";

async function testClaude(key: string): Promise<KeyAnswer> {
  try {
    await openClaude(key).models.list(
      { limit: 1 },
      { timeout: CHECK_TIME, maxRetries: 1 },
    );
    return "works";
  } catch (error) {
    const isRefused =
      error instanceof Anthropic.AuthenticationError ||
      error instanceof Anthropic.PermissionDeniedError;
    return isRefused ? "refused" : "unreachable";
  }
}

export async function testKey(
  service: AiService,
  key: string,
): Promise<KeyAnswer> {
  if (service === "claude") return testClaude(key);
  const response = await fetch(`${OPEN_SERVICES[service].address}/models`, {
    headers: { authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(CHECK_TIME),
  }).catch(() => null);
  if (response?.ok) return "works";
  return response && [400, 401, 403].includes(response.status)
    ? "refused"
    : "unreachable";
}
