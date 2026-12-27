import { cva } from "class-variance-authority";

export const appButton = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition duration-200 ease-settle active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      tone: {
        spark: "bg-spark text-on-spark hover:opacity-85",
        plain: "border border-line bg-box text-words hover:bg-wash",
        quiet: "text-whisper hover:bg-wash hover:text-words",
        danger: "bg-words text-room hover:opacity-85",
      },
      size: {
        normal: "h-9 px-3.5",
        square: "size-9 text-base",
      },
    },
    defaultVariants: { tone: "plain", size: "normal" },
  },
);
