import type { Metadata } from "next";
import { Home } from "@/components/app/home";
import { findSavedKey } from "@/server/ai-keys";
import { getAllowance } from "@/server/limits";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: "New check",
  robots: { index: false },
};

export default async function NewCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string | string[] }>;
}) {
  const { idea } = await searchParams;
  const typed = typeof idea === "string" ? idea.slice(0, 400) : "";

  const viewer = await getViewer();
  const savedKey = await findSavedKey(viewer.user?.id);

  return (
    <Home
      typed={typed}
      allowance={await getAllowance(viewer)}
      email={viewer.user?.email}
      keyService={savedKey?.service}
    />
  );
}
