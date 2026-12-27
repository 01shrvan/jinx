"use client";

import {
  CatFlapIcon,
  ClosedEyeIcon,
  LensIcon,
} from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { useVisit } from "@/components/common/page-cat";
import { authClient } from "@/lib/auth-client";

const ROW =
  "flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-[15px] transition-colors hover:bg-wash [&_svg]:size-4.5 [&_svg]:text-whisper";

export function AccountPanel({ email }: { email: string }) {
  const visit = useVisit();

  async function signOut() {
    await authClient.signOut();
    visit("/", true);
  }

  return (
    <div className="p-3 pt-1 pb-6">
      <p className="truncate px-4 pt-2 pb-3 text-sm text-whisper">
        Signed in as {email}
      </p>
      <Link href="/how-it-works" className={ROW}>
        <LensIcon /> How it works
      </Link>
      <Link href="/privacy" className={ROW}>
        <ClosedEyeIcon /> Privacy
      </Link>
      <button type="button" onClick={signOut} className={ROW}>
        <CatFlapIcon /> Sign out
      </button>
    </div>
  );
}
