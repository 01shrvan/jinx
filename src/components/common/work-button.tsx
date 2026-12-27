"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { YarnIcon } from "./icons";

type Props = React.ComponentProps<"button"> & {
  isWorking: boolean;
  workingLabel?: string;
  icon?: React.ReactNode;
};

export function WorkButton({
  isWorking,
  workingLabel,
  icon,
  disabled,
  className,
  children,
  ...props
}: Props) {
  return (
    <button
      type="button"
      {...props}
      disabled={isWorking || disabled}
      aria-busy={isWorking}
      className={cn(className, isWorking && "disabled:opacity-80")}
    >
      {isWorking ? <YarnIcon /> : icon}
      {isWorking && workingLabel ? workingLabel : children}
    </button>
  );
}

export function SubmitButton(props: Omit<Props, "isWorking">) {
  const { pending } = useFormStatus();
  return <WorkButton {...props} type="submit" isWorking={pending} />;
}
