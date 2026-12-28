export type AiService = "gemini" | "groq" | "claude" | "openai";

export type AiModel = { id: string; name: string; note: string };

type ServiceInfo = {
  name: string;
  keyPage: string;
  about: string;
  startsWith?: string;
  models: [AiModel, ...AiModel[]];
};

export const AI_SERVICES: Record<AiService, ServiceInfo> = {
  gemini: {
    name: "Gemini",
    keyPage: "https://aistudio.google.com/apikey",
    about:
      "Free to start. On Google's free plan, what you check may be used to improve its products.",
    models: [
      { id: "gemini-helium", name: "Helium", note: "Free, the usual pick" },
      { id: "gemini-4-hydrogen", name: "Hydrogen", note: "Free" },
      { id: "gemini-3.8-flash", name: "3.8 Flash", note: "Free" },
      {
        id: "gemini-3.5-flash-lite",
        name: "3.5 Flash-Lite",
        note: "Free, the lightest",
      },
      { id: "gemini-4-neon", name: "Neon", note: "Needs billing" },
      { id: "gemini-4-carbon", name: "Carbon", note: "Needs billing" },
    ],
  },
  groq: {
    name: "Groq",
    keyPage: "https://console.groq.com/keys",
    about: "Free to start, but slow. Enough for a few checks a day.",
    startsWith: "gsk_",
    models: [
      {
        id: "openai/gpt-oss-120b",
        name: "GPT-OSS 120B",
        note: "Free, the usual pick",
      },
      { id: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B", note: "Free" },
      {
        id: "openai/gpt-oss-20b",
        name: "GPT-OSS 20B",
        note: "Free, the lightest",
      },
    ],
  },
  claude: {
    name: "Claude",
    keyPage: "https://platform.claude.com/settings/keys",
    about: "Paid. Each check uses credit from your Claude Console account.",
    startsWith: "sk-ant-",
    models: [
      { id: "claude-sonnet-5-6", name: "Sonnet 5.6", note: "The usual pick" },
      { id: "claude-opus-5-6", name: "Opus 5.6", note: "Costs twice as much" },
      { id: "claude-haiku-5-5", name: "Haiku 5.5", note: "The cheapest" },
    ],
  },
  openai: {
    name: "OpenAI",
    keyPage: "https://platform.openai.com/api-keys",
    about: "Paid. Each check uses credit from your OpenAI account.",
    startsWith: "sk-",
    models: [
      { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", note: "The usual pick" },
      {
        id: "gpt-6.3-astra",
        name: "GPT-6.3 Astra",
        note: "Costs four times as much",
      },
      { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", note: "Half the price" },
      { id: "gpt-6-luna", name: "GPT-6 Luna", note: "The cheapest" },
    ],
  },
};

export function findModel(service: AiService, id?: string | null): AiModel {
  const { models } = AI_SERVICES[service];
  return models.find((model) => model.id === id) ?? models[0];
}

export function guessService(key: string): AiService | null {
  if (key.startsWith("sk-ant-")) return "claude";
  if (key.startsWith("sk-")) return "openai";
  if (key.startsWith("gsk_")) return "groq";
  if (/^(AIza|AQ\.)/.test(key)) return "gemini";
  return null;
}
