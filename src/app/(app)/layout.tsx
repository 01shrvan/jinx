import { DeleteDialog } from "@/components/app/delete-dialog";
import { LongCat } from "@/components/app/long-cat";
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
        account={user && { id: user.id, email: user.email }}
        ideas={ideas}
        newRivals={rivals.length}
      />
      {children}
      <DeleteDialog ideas={ideas} />
    </div>
  );
}
