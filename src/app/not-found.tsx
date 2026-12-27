import type { Metadata } from "next";
import { Link } from "@/components/common/link";
import { SittingCat } from "@/components/common/cat";
import { offsetButton } from "@/components/common/offset-button";
import { PageShell } from "@/components/common/page-shell";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <SiteLayout>
      <PageShell
        title="Nothing here"
        text="This page doesn't exist, its link was turned off, or it belongs to someone else."
      >
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8 border-b-2 border-ink">
          <Link
            href="/"
            className={offsetButton({ tone: "dark", className: "mb-10" })}
          >
            Go to the start
          </Link>
          <SittingCat className="h-56" />
        </div>
      </PageShell>
    </SiteLayout>
  );
}
