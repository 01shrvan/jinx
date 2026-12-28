"use client";

import {
  CatFlapIcon,
  ClosedEyeIcon,
  CollarBellIcon,
  LensIcon,
} from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { WorkButton } from "@/components/common/work-button";
import { useSignOut } from "@/lib/use-sign-out";

const ROW =
  "flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-[15px] transition-colors hover:bg-wash [&_svg]:size-4.5 [&_svg]:text-whisper";

export function AccountPanel({ name, email }: { name: string; email: string }) {
  const { signOut, isLeaving } = useSignOut();

  return (
    <div className="p-3 pt-1 pb-6">
      <div className="px-4 pt-2 pb-3">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-sm text-whisper">{email}</p>
      </div>
      <Link href="/account" className={ROW}>
        <CollarBellIcon /> My account
      </Link>
      <Link href="/how-it-works" className={ROW}>
        <LensIcon /> How it works
      </Link>
      <Link href="/privacy" className={ROW}>
        <ClosedEyeIcon /> Privacy
      </Link>
      <WorkButton
        onClick={signOut}
        isWorking={isLeaving}
        workingLabel="Signing out"
        icon={<CatFlapIcon />}
        className={ROW}
      >
        Sign out
      </WorkButton>
    </div>
  );
}
