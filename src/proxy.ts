import { type NextRequest, NextResponse } from "next/server";
import { findSecureAddress } from "./lib/secure-address";

const PRIVATE_PATHS =
  /^\/(account|api|check|confirm|ideas|new|reset|s|welcome)(\/|$)/;

function writePolicy(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

function isSentByAnotherSite(request: NextRequest): boolean {
  if (request.method === "GET" || request.method === "HEAD") return false;
  const from = request.headers.get("sec-fetch-site");
  return from !== null && from !== "same-origin" && from !== "none";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const secureAddress = findSecureAddress(
    {
      path: pathname + search,
      scheme: request.headers.get("x-forwarded-proto"),
    },
    process.env.BETTER_AUTH_URL,
  );
  if (secureAddress) return NextResponse.redirect(secureAddress, 308);

  if (isSentByAnotherSite(request)) {
    return new NextResponse("Not allowed", { status: 403 });
  }

  const policy = writePolicy(btoa(crypto.randomUUID()));
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  if (PRIVATE_PATHS.test(pathname)) {
    response.headers.set("x-robots-tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
