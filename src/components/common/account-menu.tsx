"use client";

import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSignOut } from "@/lib/use-sign-out";
import { AppMenuContent, AppMenuItem } from "./app-menu";
import {
  CatFlapIcon,
  ClosedEyeIcon,
  CollarBellIcon,
  LensIcon,
  YarnIcon,
} from "./icons";
import { Link } from "./link";

export function AccountMenu({
  email,
  className,
  children,
  ...place
}: {
  email: string;
  className: string;
  children: React.ReactNode;
} & Pick<React.ComponentProps<typeof AppMenuContent>, "side" | "align">) {
  const { signOut, isLeaving } = useSignOut();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger aria-label="Your account" className={className}>
        {children}
      </DropdownMenuTrigger>
      <AppMenuContent {...place}>
        <p className="mb-1 truncate border-b border-line px-2.5 pt-1.5 pb-2.5 text-[13px] text-whisper">
          {email}
        </p>
        <AppMenuItem asChild>
          <Link href="/account">
            <CollarBellIcon /> My account
          </Link>
        </AppMenuItem>
        <AppMenuItem asChild>
          <Link href="/how-it-works">
            <LensIcon /> How it works
          </Link>
        </AppMenuItem>
        <AppMenuItem asChild>
          <Link href="/privacy">
            <ClosedEyeIcon /> Privacy
          </Link>
        </AppMenuItem>
        <AppMenuItem
          disabled={isLeaving}
          onSelect={(event) => {
            event.preventDefault();
            void signOut();
          }}
        >
          {isLeaving ? <YarnIcon /> : <CatFlapIcon />}
          {isLeaving ? "Signing out" : "Sign out"}
        </AppMenuItem>
      </AppMenuContent>
    </DropdownMenu>
  );
}
