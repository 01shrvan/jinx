import { cva } from "class-variance-authority";

export const offsetButton = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-ink font-mono text-[15px] leading-none whitespace-nowrap transition duration-200 ease-settle active:translate-x-[-2px] active:translate-y-[2px] active:shadow-none disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      tone: {
        dark: "bg-ink text-sheet shadow-[-2px_2px_0_0_var(--pencil)] hover:bg-graphite",
        light: "bg-sheet text-ink panel-shadow hover:bg-smoke",
        green: "bg-moss text-sheet panel-shadow hover:bg-moss-deep",
        bright: "bg-eye text-ink panel-shadow hover:bg-sheet",
        danger: "bg-claw text-sheet panel-shadow hover:bg-claw/85",
      },
      size: {
        small: "h-9 px-3 text-sm",
        normal: "h-11 px-4",
        square: "size-11",
      },
    },
    defaultVariants: { tone: "light", size: "normal" },
  },
);
