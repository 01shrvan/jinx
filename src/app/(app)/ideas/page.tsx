import type { Metadata } from "next";
import { AllIdeas } from "@/components/app/all-ideas";
import { loadIdeas } from "@/server/idea-items";

export const metadata: Metadata = {
  title: "My ideas",
  robots: { index: false },
};

export default async function IdeasPage() {
  const { user, ideas, rivals } = await loadIdeas();

  return <AllIdeas ideas={ideas} rivals={rivals} signedIn={user !== null} />;
}
