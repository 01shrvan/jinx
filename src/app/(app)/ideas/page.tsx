import { redirect } from "next/navigation";

export default async function IdeasPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const { view } = await searchParams;
  const isKnown = view === "watching" || view === "new";
  redirect(isKnown ? `/new?ideas=true&view=${view}` : "/new?ideas=true");
}
