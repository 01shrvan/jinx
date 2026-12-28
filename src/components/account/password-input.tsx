"use client";

import { useState } from "react";
import { ClosedEyeIcon, EyeIcon } from "@/components/common/icons";
import { cn } from "@/lib/utils";

export function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        required
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn(className, "pr-12")}
      />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-lg opacity-50 transition-opacity hover:opacity-100"
      >
        {isVisible ? <ClosedEyeIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
