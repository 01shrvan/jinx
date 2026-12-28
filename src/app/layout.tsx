import type { Metadata, Viewport } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { PageCat } from "@/components/common/page-cat";
import { BRAND, PROMISE, TAGLINE } from "@/lib/brand";
import { readColors } from "@/lib/colors";
import { SITE_URL } from "@/lib/site-url";
import { parseTheme, THEME_COOKIE } from "@/lib/themes";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND} | ${TAGLINE}`, template: `%s | ${BRAND}` },
  description: PROMISE,
  applicationName: BRAND,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: BRAND, locale: "en_IN", url: "./" },
  twitter: { card: "summary_large_image" },
};

export async function generateViewport(): Promise<Viewport> {
  const { ink } = await readColors();
  return { themeColor: ink };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <html
      lang="en"
      data-theme={theme}
      data-scroll-behavior="smooth"
      className={`${fontVariables} scroll-smooth`}
    >
      <body>
        <NuqsAdapter>
          <ThemeProvider initial={theme}>
            <PageCat>{children}</PageCat>
          </ThemeProvider>
        </NuqsAdapter>
        <Toaster
          position="bottom-center"
          toastOptions={{
            className:
              "!rounded-none !border-2 !border-ink !bg-sheet !font-sans !text-[15px] !text-ink !shadow-[-4px_4px_0_0_var(--ink)]",
          }}
        />
      </body>
    </html>
  );
}
