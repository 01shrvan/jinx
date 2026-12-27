import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { SiteFooter } from "@/components/common/site-footer";
import { SiteHeader } from "@/components/common/site-header";
import { BRAND, PROMISE, TAGLINE } from "@/lib/brand";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3400"),
  title: { default: `${BRAND} | ${TAGLINE}`, template: `%s | ${BRAND}` },
  description: PROMISE,
};

export const viewport: Viewport = { themeColor: "#2b8d54" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
