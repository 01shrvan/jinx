"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { Expand } from "@/components/common/expand";
import { WorkButton } from "@/components/common/work-button";
import { AI_SERVICES, type AiService, guessService } from "@/lib/ai-services";
import { cn } from "@/lib/utils";
import { saveAiKey } from "@/server/key-actions";
import { PasswordInput } from "./password-input";
import { APP_INPUT } from "./styles";

const SERVICES = Object.keys(AI_SERVICES) as AiService[];

export function KeyForm({
  current,
  onSaved,
  onCancel,
}: {
  current?: AiService;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [service, setService] = useState<AiService>(current ?? "gemini");
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { name, keyPage, about } = AI_SERVICES[service];

  function type(value: string) {
    setKey(value);
    setError(null);
    const guess = guessService(value.trim());
    if (guess) setService(guess);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    const result = await saveAiKey(service, key).catch(() => ({
      error: "That didn't save. Please try again.",
    }));
    setIsSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast.success(`${name} key saved.`);
    onSaved();
    router.refresh();
  }

  return (
    <form onSubmit={save} className="grid gap-5 text-sm">
      <div>
        <div
          role="radiogroup"
          aria-label="Whose key is it?"
          className="grid grid-cols-4 gap-1 rounded-md border border-line p-1"
        >
          {SERVICES.map((option) => (
            <label
              key={option}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-[5px] font-medium transition-colors duration-200 has-focus-visible:outline-2",
                option === service
                  ? "bg-wash text-words"
                  : "text-whisper hover:text-words",
              )}
            >
              <input
                type="radio"
                name="service"
                value={option}
                checked={option === service}
                onChange={() => setService(option)}
                className="sr-only"
              />
              {AI_SERVICES[option].name}
            </label>
          ))}
        </div>
        <p className="mt-3 min-h-10 leading-snug text-whisper">{about}</p>
      </div>
      <div className="grid gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="ai-key">Your {name} key</label>
          <a
            href={keyPage}
            target="_blank"
            rel="noreferrer"
            className="text-whisper underline underline-offset-4 hover:text-words"
          >
            Get a key
          </a>
        </div>
        <PasswordInput
          id="ai-key"
          value={key}
          onChange={(event) => type(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste it here"
          className={APP_INPUT}
        />
        <p className="leading-snug text-whisper">
          Stored locked and only used for your checks. Remove it any time in My
          account.
        </p>
      </div>
      <div>
        <Expand open={error !== null}>
          <p
            role="alert"
            className="mb-5 rounded-md bg-wash px-3.5 py-3 leading-snug"
          >
            {error}
          </p>
        </Expand>
        <div className="flex justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className={appButton()}
            >
              Not now
            </button>
          )}
          <WorkButton
            type="submit"
            disabled={key.trim() === ""}
            isWorking={isSaving}
            workingLabel="Checking it"
            className={appButton({ tone: "spark" })}
          >
            Save key
          </WorkButton>
        </div>
      </div>
    </form>
  );
}
