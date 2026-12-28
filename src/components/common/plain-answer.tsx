export function PlainAnswer({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-6 md:p-9">
      <h2 className="font-poster text-[28px] leading-tight font-medium">
        {title}
      </h2>
      <p className="mt-3 max-w-[48ch] leading-relaxed text-graphite">
        {children}
      </p>
    </div>
  );
}
