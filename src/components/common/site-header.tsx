import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { getViewer } from "@/server/viewer";
import { AccountMenu } from "./account-menu";
import { CatMark } from "./cat";
import { CatPattern } from "./cat-pattern";
import { IdeaLink } from "./idea-link";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const { user } = await getViewer();

  return (
    <header className="sticky top-0 z-40 h-16 bg-ink text-sheet">
      <CatPattern />
      <div className="relative flex h-full items-center gap-4 px-5 md:px-10">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2"
          aria-label={`${BRAND} home`}
        >
          <CatMark className="size-8" />
          <span className="font-poster text-[28px] leading-none font-semibold tracking-[-0.03em]">
            {BRAND}
          </span>
        </Link>
        <NavLinks signedIn={user !== null} />
        <IdeaLink />
        {user && <AccountMenu name={user.name} email={user.email} />}
      </div>
    </header>
  );
}
