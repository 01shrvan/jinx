import type { Metadata } from "next";
import { Home } from "@/components/app/home";
import { getAllowance } from "@/server/limits";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = { title: "New check" };

export default async function NewCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string | string[] }>;
}) {
  const { idea } = await searchParams;
  const typed = typeof idea === "string" ? idea.slice(0, 400) : "";

  const viewer = await getViewer();

  return (
    <Home
      typed={typed}
      allowance={await getAllowance(viewer)}
      signedIn={viewer.user !== null}
    />
  );
}
