"use client";

import { useOpen } from "@/lib/use-open";
import { KeyForm } from "./key-form";

export function KeyStep({ idea }: { idea: string }) {
  const [, setIsOpen] = useOpen("key");

  return (
    <div className="w-full max-w-110 rounded-lg border border-line bg-box p-5 shadow-xl md:p-6">
      {idea && (
        <p className="mb-5 border-b border-line pb-4 text-sm leading-snug">
          <span className="block text-whisper">Up next</span>
          <span className="line-clamp-2 break-words">{idea}</span>
        </p>
      )}
      <KeyForm onSaved={() => void setIsOpen(false)} />
    </div>
  );
}
