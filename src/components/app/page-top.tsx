import { Backdrop } from "@/components/theme/backdrop";

export function PageTop({ title, text }: { title: string; text: string }) {
  return (
    <header className="sticky top-0 flex h-76 shrink-0 justify-center overflow-hidden px-5 pt-30 text-center">
      <Backdrop />
      <div className="absolute inset-x-0 top-0 h-4/5 bg-linear-to-b from-room via-room/65 to-transparent" />
      <div className="relative min-w-0 arrive">
        <h1 className="text-[34px] leading-tight font-medium tracking-tight break-words md:text-[48px]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] break-words">{text}</p>
      </div>
    </header>
  );
}
