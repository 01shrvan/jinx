import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountRow } from "@/components/account/account-row";
import { CheckPaws } from "@/components/account/check-paws";
import { Devices } from "@/components/account/devices";
import { LeaveDialog } from "@/components/account/leave-dialog";
import { NameForm } from "@/components/account/name-form";
import { PasswordDialog } from "@/components/account/password-dialog";
import { YourCat } from "@/components/account/your-cat";
import { YourKey } from "@/components/account/your-key";
import { PageTop } from "@/components/app/page-top";
import { catSeed } from "@/lib/cat-seed";
import { loadAccount } from "@/server/account-details";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false },
};

export default async function AccountPage() {
  const account = await loadAccount();
  if (!account) redirect("/sign-in?next=/account");
  const { user, joined, allowance, savedKey, hasPassword, logins, devices } =
    account;

  return (
    <main className="flex min-h-dvh flex-col">
      <PageTop title={user.name} text={`Here since ${joined}`} />
      <div className="relative flex-1 bg-page pb-16">
        <div className="mx-auto max-w-250 px-5 md:px-8">
          <div className="relative -mt-14 mb-9">
            <YourCat seed={catSeed(user)} />
          </div>
          <AccountRow title="Your name" text="Only you see this.">
            <NameForm key={user.name} name={user.name} />
          </AccountRow>
          <AccountRow
            title="Your AI key"
            text="Your checks run on this key. Gemini, Groq, Claude and OpenAI keys work."
          >
            <YourKey saved={savedKey} />
          </AccountRow>
          <AccountRow
            title={savedKey ? "Checks" : "Free checks"}
            text={`A check comes back 24 hours after you use it. Checks that break don't count.${savedKey ? "" : " People on the same internet connection share these."}`}
          >
            <CheckPaws allowance={allowance} />
          </AccountRow>
          <AccountRow
            title="Signing in"
            text="Alerts about new rivals go to this email."
          >
            <p className="text-[15px] break-words">{user.email}</p>
            {logins.length > 0 && (
              <p className="mt-1 text-sm text-whisper">
                Connected to {logins.join(" and ")}
              </p>
            )}
            {hasPassword && (
              <div className="mt-5">
                <PasswordDialog />
              </div>
            )}
          </AccountRow>
          <AccountRow
            title="Where you're signed in"
            text="If you don't know one of these, sign out everywhere else and change your password."
          >
            <Devices devices={devices} />
          </AccountRow>
          <AccountRow
            title="Leave Jinx"
            text="Deletes your account and everything you checked."
          >
            <LeaveDialog hasPassword={hasPassword} />
          </AccountRow>
        </div>
      </div>
    </main>
  );
}
