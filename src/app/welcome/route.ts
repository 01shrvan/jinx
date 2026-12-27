import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeNextPath } from "@/lib/next-path";
import { claimIdeas, getSession, getViewer } from "@/server/viewer";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nextPath = safeNextPath(searchParams.get("next") ?? undefined);

  if (searchParams.has("error")) {
    const query = new URLSearchParams({ next: nextPath, expired: "true" });
    const session = await getSession();
    redirect(`${session ? "/confirm" : "/sign-in"}?${query}`);
  }

  const viewer = await getViewer();
  if (!viewer.user) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  await claimIdeas(viewer);
  redirect(nextPath);
}
