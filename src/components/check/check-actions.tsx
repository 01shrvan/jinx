"use client";

import { Bell, BellRing, Bookmark, Check, Copy, Share2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { setSaved, setShared, setWatching } from "@/server/actions";
import { offsetButton } from "@/components/common/offset-button";

type Props = {
  checkId: string;
  ideaId: string;
  signedIn: boolean;
  saved: boolean;
  watching: boolean;
  shareToken: string | null;
};

function ShareDialog({
  checkId,
  shareToken,
}: Pick<Props, "checkId" | "shareToken">) {
  const [token, setToken] = useState(shareToken);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const link = token ? `${window.location.origin}/s/${token}` : "";

  function toggle(shared: boolean) {
    startTransition(async () => {
      const result = await setShared(checkId, shared);
      if (result.error) toast.error(result.error);
      else setToken(result.token ?? null);
    });
  }

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Dialog>
      <DialogTrigger className={offsetButton({ tone: "dark" })}>
        <Share2 className="size-4" /> Share
      </DialogTrigger>
      <DialogContent className="rounded-none border-2 border-ink">
        <DialogHeader>
          <DialogTitle className="font-poster text-2xl leading-tight font-medium">
            Share this check
          </DialogTitle>
          <DialogDescription>
            Only you can see it now. A public link shows your idea, the sites
            and the quotes to anyone who has it.
          </DialogDescription>
        </DialogHeader>
        <label className="flex items-center justify-between gap-4 py-2">
          Public link
          <Switch
            checked={token !== null}
            disabled={isPending}
            onCheckedChange={toggle}
          />
        </label>
        {token && (
          <div className="flex gap-2">
            <input
              readOnly
              value={link}
              aria-label="Public link"
              onFocus={(event) => event.target.select()}
              className="h-11 min-w-0 flex-1 border-2 border-ink px-3 font-mono text-sm"
            />
            <button
              type="button"
              onClick={copy}
              className={offsetButton({ tone: "dark" })}
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CheckActions(props: Props) {
  const { checkId, ideaId, signedIn, shareToken } = props;
  const [saved, setSavedState] = useState(props.saved);
  const [watching, setWatchingState] = useState(props.watching);
  const [isPending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/sign-in?next=/check/${checkId}`}
          className={offsetButton()}
        >
          <Bookmark className="size-4" /> Sign in to save it
        </Link>
        <ShareDialog checkId={checkId} shareToken={shareToken} />
      </div>
    );
  }

  function toggleSaved() {
    startTransition(async () => {
      const result = await setSaved(ideaId, !saved);
      if (result.error) toast.error(result.error);
      else setSavedState(!saved);
    });
  }

  function toggleWatching() {
    startTransition(async () => {
      const result = await setWatching(ideaId, !watching);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setWatchingState(!watching);
      if (!watching) {
        setSavedState(true);
        toast.success("We'll check again every week and tell you.");
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={toggleSaved}
        disabled={isPending}
        aria-pressed={saved}
        className={offsetButton()}
      >
        <Bookmark className="size-4" fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </button>
      <button
        type="button"
        onClick={toggleWatching}
        disabled={isPending}
        aria-pressed={watching}
        className={offsetButton({ tone: watching ? "green" : "light" })}
      >
        {watching ? (
          <BellRing className="size-4" />
        ) : (
          <Bell className="size-4" />
        )}
        {watching ? "Watching" : "Tell me about new ones"}
      </button>
      <ShareDialog checkId={checkId} shareToken={shareToken} />
    </div>
  );
}
