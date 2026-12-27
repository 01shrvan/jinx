import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/account/sign-in-form";
import { SittingCat } from "@/components/common/cat";
import { SlantedPair } from "@/components/common/comic";
import { LookAround } from "@/components/common/look-around";
import { safeNextPath } from "@/lib/next-path";
import { hasGithubLogin } from "@/server/auth";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = { title: "Sign in" };

const REASONS = [
  "Keep your ideas and open them on any device",
  "Have an idea checked again every week",
  "See what's new since your last visit",
];

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const nextPath = safeNextPath((await searchParams).next);
  const { user } = await getViewer();
  if (user) redirect(nextPath);

  return (
    <main className="mx-auto w-full max-w-[1180px] px-5 pt-14 pb-28 md:pt-20">
      <LookAround>
        <SlantedPair
          rightColor="var(--moss-pale)"
          left={
            <div className="p-6 md:p-10">
              <SignInForm nextPath={nextPath} hasGithub={hasGithubLogin} />
            </div>
          }
          right={
            <div className="flex h-full flex-col justify-between p-6 pb-0 md:p-10 md:pb-0">
              <div>
                <h2 className="max-w-[20ch] font-poster text-[28px] leading-tight font-medium">
                  You can check ideas without an account. Sign in to:
                </h2>
                <ul className="mt-6 grid gap-3 text-graphite">
                  {REASONS.map((reason) => (
                    <li key={reason} className="border-t-2 border-ink pt-3">
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
              <SittingCat
                mood="watching"
                className="mt-10 h-60 self-end md:h-72"
              />
            </div>
          }
        />
      </LookAround>
    </main>
  );
}
