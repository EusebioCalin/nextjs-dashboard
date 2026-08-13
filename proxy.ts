import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextResponse, type NextRequest } from "next/server";

// export default NextAuth(authConfig).auth;
const { auth } = NextAuth(authConfig);

export default auth(async (req: NextRequest) => {
  const startTime = performance.now();
  const { pathname } = req.nextUrl;

  const response = NextResponse.next();
  const duration = (performance.now() - startTime).toFixed(2);

  // 1. Performance & Diagnostic Headers
  response.headers.set('X-Response-Time', `${duration}ms`);
  response.headers.set(
    'Server-Timing',
    `proxy;dur=${duration};desc="Proxy Execution"`
  );

  // 2. Security Hardening Headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  );
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=()'
  );
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  console.log(`\x1b[31m[Proxy] ${req.method} ${pathname} - ${duration}ms\x1b[0m`);
  // console.log(`\x1b[31m[Proxy] response: ${JSON.stringify(response)}\x1b[0m`);
  return response;
});

export const config = {
  // https://nextjs.org/docs/app/api-reference/file-conventions/proxy#matcher
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}