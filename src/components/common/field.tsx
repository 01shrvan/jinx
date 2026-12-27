import { cn } from "@/lib/utils";

export const fieldStyle =
  "w-full border-2 border-ink bg-sheet px-4 outline-none focus-visible:ring-3 focus-visible:ring-eye";

export function Field({
  label,
  className,
  ...input
}: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="grid gap-2">
      <span className="text-sm">{label}</span>
      <input {...input} className={cn(fieldStyle, "h-12", className)} />
    </label>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="border-2 border-ink bg-claw-pale px-4 py-3 text-sm"
    >
      {children}
    </p>
  );
}
