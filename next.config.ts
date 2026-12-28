import type { NextConfig } from "next";
import { findLocalHosts } from "./src/lib/local-network";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

if (process.env.NODE_ENV === "production") {
  headers.push(
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    },
  );
}

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  allowedDevOrigins: findLocalHosts(),
  turbopack: { root: import.meta.dirname },
  serverExternalPackages: ["postgres", "playwright-core"],
  experimental: { serverActions: { bodySizeLimit: "20kb" } },
  outputFileTracingIncludes: {
    "/**": [
      "./src/app/*.css",
      "./src/fonts/**",
      "./node_modules/.pnpm/playwright-core@*/node_modules/playwright-core/browsers.json",
    ],
  },
  redirects: async () => [
    {
      source: "/:path((?!api/work).*)",
      has: [{ type: "host", value: "jinx-sigma-blue\\.vercel\\.app" }],
      destination: "https://jinx.shrvan.xyz/:path",
      permanent: false,
    },
  ],
  headers: async () => [
    { source: "/(.*)", headers },
    {
      source: "/mail.jpg",
      headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }],
    },
  ],
};

export default config;
