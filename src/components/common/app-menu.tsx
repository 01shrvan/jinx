import {
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function AppMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      sideOffset={8}
      className={cn(
        "w-60 rounded-md border-line bg-box p-1 themed text-words shadow-lg",
        className,
      )}
      {...props}
    />
  );
}

export function AppMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuItem>) {
  return (
    <DropdownMenuItem
      className={cn(
        "gap-3 rounded-[5px] px-2.5 py-2 text-sm transition-colors focus:bg-wash focus:text-words [&_svg]:text-whisper",
        className,
      )}
      {...props}
    />
  );
}
