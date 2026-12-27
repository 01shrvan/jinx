"use client";

import { Link } from "@/components/common/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AppDialog } from "@/components/common/app-dialog";
import { Expand } from "@/components/common/expand";
import {
  CopyIcon,
  EyeIcon,
  ShareIcon,
  TickIcon,
  YarnIcon,
} from "@/components/common/icons";
import { appButton } from "@/components/common/app-button";
import { WorkButton } from "@/components/common/work-button";
import { Switch } from "@/components/ui/switch";
import { useOpen } from "@/lib/use-open";
import { setShared, setWatching } from "@/server/actions";

type Props = {
  checkId: string;
  ideaId: string;
  signedIn: boolean;
  watching: boolean;
  shareToken: string | null;
};

function CopyLink({ link }: { link: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  }

  return (
    <div className="flex items-center gap-3 pt-5 pb-1 pl-0.5">
      <input
        readOnly
        value={link}
        aria-label="Public link"
        onFocus={(event) => event.target.select()}
        className="h-9 min-w-0 flex-1 rounded-md border border-line bg-box px-3 text-[13px] outline-none focus:border-whisper"
      />
      <button
        type="button"
        onClick={copy}
        className={appButton({ tone: "spark", className: "w-26" })}
      >
        {isCopied ? <TickIcon /> : <CopyIcon />}
        {isCopied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function ShareButton({
  checkId,
  shareToken,
}: Pick<Props, "checkId" | "shareToken">) {
  const [isOpen, setIsOpen] = useOpen("share");
  const [isShared, setIsShared] = useState(shareToken !== null);
  const [token, setToken] = useState(shareToken);
  const [isPending, startTransition] = useTransition();

  function toggle(next: boolean) {
    startTransition(async () => {
      const result = await setShared(checkId, next);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.token) setToken(result.token);
      setIsShared(next);
    });
  }

  const link = token && isOpen ? `${window.location.origin}/s/${token}` : "";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={appButton({ tone: "spark" })}
      >
        <ShareIcon /> Share
      </button>
      <AppDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Share this check"
        text="Anyone with the link can see your idea, the sites and the quotes. Turn it off and the page is gone."
      >
        <label className="flex items-center justify-between gap-4 border-t border-line pt-5">
          <span className="flex items-center gap-2.5">
            Public link
            {isPending && <YarnIcon className="text-whisper" />}
          </span>
          <Switch
            aria-busy={isPending}
            className="data-[state=checked]:bg-spark data-[state=unchecked]:bg-line"
            checked={isShared}
            disabled={isPending}
            onCheckedChange={toggle}
          />
        </label>
        <Expand open={isShared && link !== ""}>
          <CopyLink link={link} />
        </Expand>
      </AppDialog>
    </>
  );
}

export function CheckActions(props: Props) {
  const { checkId, ideaId, signedIn, shareToken } = props;
  const [watching, setWatchingState] = useState(props.watching);
  const [isPending, startTransition] = useTransition();

  function toggleWatching() {
    startTransition(async () => {
      const result = await setWatching(ideaId, !watching);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setWatchingState(!watching);
      if (!watching) toast.success("We'll check it again every week.");
    });
  }

  return (
    <>
      {signedIn ? (
        <WorkButton
          onClick={toggleWatching}
          isWorking={isPending}
          icon={<EyeIcon />}
          aria-pressed={watching}
          className={appButton({ tone: watching ? "spark" : "plain" })}
        >
          {watching ? "Watching" : "Watch"}
        </WorkButton>
      ) : (
        <Link href={`/sign-in?next=/check/${checkId}`} className={appButton()}>
          Sign in to keep it
        </Link>
      )}
      <ShareButton checkId={checkId} shareToken={shareToken} />
    </>
  );
}
