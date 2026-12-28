import { Expand } from "@/components/common/expand";

export function DoorAlert({
  message,
  children,
}: {
  message: string | null;
  children?: React.ReactNode;
}) {
  return (
    <Expand open={message !== null}>
      <p
        role="alert"
        className="mb-5 rounded-lg border border-claw bg-claw/20 px-3.5 py-3 text-sm"
      >
        {message}
        {children}
      </p>
    </Expand>
  );
}
