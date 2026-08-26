import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {

      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      const isOnAuthPage = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/signup");

      // console.log("\x1b[32m[Authorized]", auth, nextUrl, " \x1b[0m");
      // console.log("\x1b[32m[Authorized] isLoggedIn:", isLoggedIn, "\x1b[0m");

      if (isOnDashboard) {
        if (isLoggedIn) {
          return true;
        }
        // console.log("\x1b[31m[Authorized] User is not logged in, redirecting to signIn page\x1b[0m");
        return false; // redirect to signIn page
      } else if (isLoggedIn && isOnAuthPage) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;