import { Link } from "@/components/common/link";
import { catSeed } from "@/lib/cat-seed";
import { BRAND } from "@/lib/brand";
import { HOME } from "@/lib/next-path";
import { getViewer } from "@/server/viewer";
import { AccountMenu } from "./account-menu";
import { UserCat } from "./user-cat";
import { Ears, Eyes, Tail } from "./cat-body";
import { IdeaLink } from "./idea-link";
import { LookAround } from "./look-around";

export async function SiteHeader() {
  const { user } = await getViewer();
  const links = user
    ? [{ href: "/ideas", label: "My ideas" }]
    : [
        { href: "/how-it-works", label: "How it works" },
        { href: "/ideas", label: "My ideas" },
        { href: "/sign-in", label: "Sign in" },
      ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-6 z-40 flex justify-center px-4">
      <LookAround className="pointer-events-auto relative text-sheet sticker">
        <Ears />
        <Tail />
        <nav className="relative flex h-14 items-center gap-1 rounded-full bg-ink pr-2 pl-4.5 text-[15px] whitespace-nowrap max-sm:gap-0 max-sm:pl-4">
          <Link
            href={user ? HOME : "/"}
            aria-label={`${BRAND} home`}
            className="mr-1 flex items-center gap-3 sm:mr-2 md:mr-8"
          >
            <Eyes />
            <span className="font-poster text-[22px] font-semibold tracking-[-0.02em] max-[420px]:sr-only">
              {BRAND}
            </span>
          </Link>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`rounded-full px-3.5 py-2 text-sheet/75 transition-colors hover:bg-sheet/12 hover:text-sheet max-sm:px-2.5 ${href === "/how-it-works" ? "max-sm:hidden" : ""}`}
            >
              {label}
            </Link>
          ))}
          <IdeaLink />
          {user && (
            <AccountMenu
              email={user.email}
              align="end"
              className="ml-1.5 rounded-full border-2 border-eye transition-transform duration-300 ease-settle hover:scale-108"
            >
              <UserCat seed={catSeed(user)} className="size-8.5 rounded-full" />
            </AccountMenu>
          )}
        </nav>
      </LookAround>
    </header>
  );
}
