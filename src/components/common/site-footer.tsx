import { Link } from "@/components/common/link";
import { BRAND, TAGLINE } from "@/lib/brand";
import { CatMark } from "./cat";
import { CatPattern } from "./cat-pattern";

const LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/ideas", label: "My ideas" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/removal", label: "Remove my site" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-sheet">
      <CatPattern />
      <div className="relative mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-8 gap-y-5 px-5 py-10">
        <p className="mr-auto flex items-center gap-3 font-poster text-lg font-medium max-md:w-full">
          <CatMark className="size-8" />
          {BRAND} | {TAGLINE}
        </p>
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="font-mono text-sm text-sheet/75 transition-colors hover:text-eye"
          >
            {label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
