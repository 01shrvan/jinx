import Anthropic from "@anthropic-ai/sdk";
import { AI_SERVICES, type AiService, findModel } from "../../lib/ai-services";
import { ClaudeModel, openClaude } from "./claude";
import { OpenModel } from "./open";
import type { Model } from "./types";

const CHECK_TIME = 12_000;

type OpenService = {
  address: string;
  spares: string[];
  fastModels: string[];
  tokensPerMinute?: number;
  takesEffort?: boolean;
};

const OPEN_SERVICES: Record<Exclude<AiService, "claude">, OpenService> = {
  gemini: {
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
    spares: ["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
    fastModels: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
    takesEffort: true,
  },
  groq: {
    address: "https://api.groq.com/openai/v1",
    spares: ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"],
    fastModels: ["openai/gpt-oss-20b"],
    tokensPerMinute: 8_000,
  },
  openai: {
    address: "https://api.openai.com/v1",
    spares: [],
    fastModels: ["gpt-6-luna"],
    takesEffort: true,
  },
};

export function createKeyModel(
  service: AiService,
  key: string,
  picked?: string | null,
): Model {
  const { id } = findModel(service, picked);
  if (service === "claude") return new ClaudeModel(key, id);
  const { address, spares, ...settings } = OPEN_SERVICES[service];
  return new OpenModel({
    ...settings,
    address: `${address}/chat/completions`,
    models: [...new Set([id, ...spares])],
    key,
    owner: AI_SERVICES[service].name,
  });
}

export type KeyAnswer = "works" | "refused" | "no model" | "unreachable";

async function testClaude(key: string, model: string): Promise<KeyAnswer> {
  try {
    await openClaude(key).models.retrieve(model, undefined, {
      timeout: CHECK_TIME,
      maxRetries: 1,
    });
    return "works";
  } catch (error) {
    if (error instanceof Anthropic.NotFoundError) return "no model";
    const isRefused =
      error instanceof Anthropic.AuthenticationError ||
      error instanceof Anthropic.PermissionDeniedError;
    return isRefused ? "refused" : "unreachable";
  }
}

export async function testKey(
  service: AiService,
  key: string,
  picked?: string | null,
): Promise<KeyAnswer> {
  const { id } = findModel(service, picked);
  if (service === "claude") return testClaude(key, id);

  const response = await fetch(`${OPEN_SERVICES[service].address}/models`, {
    headers: { authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(CHECK_TIME),
  }).catch(() => null);
  if (!response?.ok) {
    return response && [400, 401, 403].includes(response.status)
      ? "refused"
      : "unreachable";
  }
  const { data = [] } = (await response.json().catch(() => ({}))) as {
    data?: { id: string }[];
  };
  const isOffered = data.some(
    (model) => model.id.replace("models/", "") === id,
  );
  return isOffered || data.length === 0 ? "works" : "no model";
}
