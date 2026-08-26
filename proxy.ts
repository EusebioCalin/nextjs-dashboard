// proxy.ts
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextFetchEvent, NextRequest, NextResponse } from "next/server";
import { NextApiRequest, NextApiResponse } from "next";
// import { auth } from "@/auth";
const { auth } = NextAuth(authConfig);
// export { auth as proxy } from "@/auth"

// 👈 Create the Edge-safe middleware runner from authConfig

export async function proxy(req: NextApiRequest, event: NextApiResponse) {
  const startTime = performance.now();
  // console.log("\x1b[32m[Proxy] Request received:",
  //   req.method,
  //   '---',
  //   req.url,
  //   '---',
  //   "\x1b[0m");

  // 1. Let NextAuth execute `callbacks.authorized` in auth.config.ts.
  // `response` will be either:
  //   - A 307 Redirect to /login (if authorized returned false)
  //   - A 307 Redirect to /dashboard (if logged in user visited /login)
  //   - NextResponse.next() (if access is allowed)
  const response = (await auth(req as any, event)) as unknown as NextResponse | null;

  // 2. Append custom timing & security headers to WHATEVER response NextAuth returned
  const duration = (performance.now() - startTime).toFixed(2);
  if (response) {
    response.headers.set('X-Response-Time', `${duration}ms`);
    response.headers.set('Server-Timing', `proxy;dur=${duration};desc="Proxy Execution"`);
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    // console.log("\x1b[32m[Proxy] Response sent:",
    //   response.status,
    //   response.headers.get('X-Response-Time'),
    //   "\x1b[0m");

    return response;
  }
  return;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
