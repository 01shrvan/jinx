import { DeleteDialog } from "@/components/app/delete-dialog";
import { LongCat } from "@/components/app/long-cat";
import { catSeed } from "@/lib/cat-seed";
import { loadIdeas } from "@/server/idea-items";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, ideas, rivals } = await loadIdeas();

  return (
    <div className="min-h-dvh bg-room themed">
      <LongCat
        account={
          user && { name: user.name, email: user.email, cat: catSeed(user) }
        }
        ideas={ideas}
        newRivals={rivals.length}
      />
      {children}
      <DeleteDialog ideas={ideas} />
    </div>
  );
}
