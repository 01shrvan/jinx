import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { PageCat } from "@/components/common/page-cat";
import { BRAND, PROMISE, TAGLINE } from "@/lib/brand";
import { parseTheme, THEME_COOKIE } from "@/lib/themes";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3400"),
  title: { default: `${BRAND} | ${TAGLINE}`, template: `%s | ${BRAND}` },
  description: PROMISE,
};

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
