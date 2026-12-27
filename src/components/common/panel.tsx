import { cn } from "@/lib/utils";

export function Panel({
  title,
  text,
  alignRight,
  className,
  children,
}: {
  title: string;
  text: string;
  alignRight?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex h-full flex-col p-6 md:p-8", className)}>
      <div className="flex flex-1 items-center">
        <div className="w-full min-w-0">{children}</div>
      </div>
      <div className={cn("mt-8", alignRight && "md:ml-auto md:text-right")}>
        <h3 className="font-poster text-[28px] leading-tight font-medium">
          {title}
        </h3>
        <p className="mt-2 max-w-[44ch] font-mono text-sm leading-relaxed text-graphite">
          {text}
        </p>
      </div>
    </div>
  );
}
