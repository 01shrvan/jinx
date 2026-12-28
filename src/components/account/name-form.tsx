"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { APP_INPUT } from "./styles";

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [typed, setTyped] = useState(name);
  const [isSaving, setIsSaving] = useState(false);
  const isSame = typed.trim() === name || typed.trim() === "";

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (isSame) return;
    setIsSaving(true);
    const { error } = await authClient.updateUser({ name: typed.trim() });
    setIsSaving(false);
    if (error) {
      toast.error(describeAuthError(error.code, error.status));
      return;
    }
    toast.success("Saved.");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="flex max-w-110 gap-2">
      <input
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        maxLength={40}
        autoComplete="nickname"
        aria-label="Your name"
        className={APP_INPUT}
      />
      <WorkButton
        type="submit"
        isWorking={isSaving}
        workingLabel="Saving"
        disabled={isSame}
        className={appButton({ tone: "spark", className: "h-11" })}
      >
        Save
      </WorkButton>
    </form>
  );
}
