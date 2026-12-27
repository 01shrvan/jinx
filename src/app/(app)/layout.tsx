import { DeleteDialog } from "@/components/app/delete-dialog";
import { LongCat } from "@/components/app/long-cat";
import { loadIdeas } from "@/server/idea-items";
import { describeAllowance } from "@/server/limits";
import { getViewer } from "@/server/viewer";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ user, ideas, rivals }, allowance] = await Promise.all([
    loadIdeas(),
    getViewer().then(describeAllowance),
  ]);

  return (
    <div className="min-h-dvh bg-room themed">
      <LongCat
        account={user && { id: user.id, email: user.email }}
        ideas={ideas}
        rivals={rivals}
        allowance={allowance}
      />
      {children}
      <DeleteDialog ideas={ideas} />
    </div>
  );
}
