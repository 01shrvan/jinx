import { cn } from "@/lib/utils";

export function PageTitle({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
      <div>
        <h1 className="max-w-[18ch] font-poster text-5xl leading-[1.02] font-semibold tracking-[-0.03em] text-balance md:text-7xl">
          {title}
        </h1>
        {text && (
          <p className="mt-5 max-w-[52ch] font-mono text-[15px] leading-relaxed text-balance text-graphite">
            {text}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}

export function PageShell({
  className,
  children,
  ...title
}: React.ComponentProps<typeof PageTitle> & {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[1180px] px-5 pt-14 pb-28 md:pt-20 md:pb-36",
        className,
      )}
    >
      <PageTitle {...title} />
      {children}
    </main>
  );
}
