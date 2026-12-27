"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLinks({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const links = [
    { href: "/how-it-works", label: "How it works", hideOnPhone: true },
    { href: "/ideas", label: "My ideas", hideOnPhone: !signedIn },
  ];
  if (!signedIn) {
    links.push({ href: "/sign-in", label: "Sign in", hideOnPhone: false });
  }

  return (
    <nav className="flex items-center gap-8 font-poster font-medium whitespace-nowrap sm:text-lg md:mr-3">
      {links.map(({ href, label, hideOnPhone }) => {
        const isCurrent = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "transition-colors hover:text-eye",
              isCurrent && "text-eye",
              hideOnPhone && "max-sm:hidden",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
