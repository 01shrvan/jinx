import { cva } from "class-variance-authority";

export const offsetButton = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg border border-ink font-mono text-[15px] leading-none transition-[transform,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-45 active:translate-x-[-2px] active:translate-y-[2px] active:shadow-none",
  {
    variants: {
      tone: {
        dark: "bg-ink text-sheet shadow-[-2px_2px_0_0_var(--pencil)] hover:bg-graphite",
        light: "bg-sheet text-ink panel-shadow hover:bg-smoke",
        green: "bg-moss text-sheet panel-shadow hover:bg-moss-deep",
      },
      size: { small: "h-9 px-3 text-sm", normal: "h-11 px-4" },
    },
    defaultVariants: { tone: "light", size: "normal" },
  },
);
