"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useVisit } from "./page-cat";

type Props = Omit<React.ComponentProps<typeof NextLink>, "href"> & {
  href: string;
};

export function Link({ href, ...rest }: Props) {
  const visit = useVisit();
  const pathname = usePathname();
  const isSamePage = href.split(/[?#]/)[0] === pathname;

  return (
    <NextLink
      href={href}
      {...rest}
      onNavigate={(event) => {
        if (isSamePage) return;
        event.preventDefault();
        visit(href);
      }}
    />
  );
}
