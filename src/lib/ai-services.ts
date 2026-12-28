export type AiService = "gemini" | "groq" | "claude" | "openai";

export const AI_SERVICES: Record<
  AiService,
  { name: string; keyPage: string; about: string }
> = {
  gemini: {
    name: "Gemini",
    keyPage: "https://aistudio.google.com/apikey",
    about:
      "Free to start. On Google's free plan, what you check may be used to improve its products.",
  },
  groq: {
    name: "Groq",
    keyPage: "https://console.groq.com/keys",
    about: "Free to start, but slow. Enough for a few checks a day.",
  },
  claude: {
    name: "Claude",
    keyPage: "https://platform.claude.com/settings/keys",
    about: "Paid. Each check uses credit from your Claude Console account.",
  },
  openai: {
    name: "OpenAI",
    keyPage: "https://platform.openai.com/api-keys",
    about: "Paid. Each check uses credit from your OpenAI account.",
  },
};

export function guessService(key: string): AiService | null {
  if (key.startsWith("sk-ant-")) return "claude";
  if (key.startsWith("sk-")) return "openai";
  if (key.startsWith("gsk_")) return "groq";
  if (/^(AIza|AQ\.)/.test(key)) return "gemini";
  return null;
}
