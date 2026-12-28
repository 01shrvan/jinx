"use client";

import { AppMenuContent, AppMenuItem } from "@/components/common/app-menu";
import { TickIcon, UnfoldIcon } from "@/components/common/icons";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AiModel } from "@/lib/ai-services";
import { cn } from "@/lib/utils";
import { APP_INPUT } from "./styles";

export function ModelPicker({
  models,
  picked,
  onPick,
}: {
  models: AiModel[];
  picked: AiModel;
  onPick: (id: string) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id="ai-model"
        aria-label={`Model: ${picked.name}`}
        className={cn(
          APP_INPUT,
          "flex items-center gap-3 text-left focus-visible:border-whisper",
        )}
      >
        <span className="shrink-0">{picked.name}</span>
        <span className="min-w-0 flex-1 truncate text-right text-[13px] text-whisper">
          {picked.note}
        </span>
        <UnfoldIcon className="shrink-0 text-whisper" />
      </DropdownMenuTrigger>
      <AppMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
        {models.map((model) => (
          <AppMenuItem key={model.id} onSelect={() => onPick(model.id)}>
            <span className="min-w-0 flex-1">
              <span className="block">{model.name}</span>
              <span className="block text-[13px] text-whisper">
                {model.note}
              </span>
            </span>
            {model.id === picked.id && <TickIcon />}
          </AppMenuItem>
        ))}
      </AppMenuContent>
    </DropdownMenu>
  );
}
