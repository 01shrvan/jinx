export function AccountRow({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-x-14 gap-y-5 border-t border-line py-9 md:grid-cols-[17rem_1fr]">
      <div>
        <h2 className="text-lg leading-tight font-medium">{title}</h2>
        <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-whisper">
          {text}
        </p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
