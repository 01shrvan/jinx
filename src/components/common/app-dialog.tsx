import { PeekingCat } from "@/components/common/cat";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function AppDialog({
  open,
  onOpenChange,
  title,
  text,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "gap-0 rounded-lg border-line bg-page p-6 themed text-words shadow-2xl smooth data-[state=closed]:slide-out-to-bottom-4 data-[state=open]:slide-in-from-bottom-10",
          className,
        )}
      >
        <PeekingCat className="absolute right-8 bottom-full h-14" />
        <DialogTitle className="pr-8 text-xl leading-tight font-medium tracking-tight">
          {title}
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-sm leading-relaxed text-whisper">
          {text}
        </DialogDescription>
        <div className="mt-6">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
