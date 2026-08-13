import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {

      // console.log('Auth Callback Invoked');
      // console.log("\x1b[32mAuth Callback Invoked\x1b[0m");
      // console.log('Auth Object:', auth);
      // console.log('Next URL:', nextUrl);
      // console.log("\x1b[32m\n ------- \n\x1b[0m");

      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      const isOnAuthPage = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/signup");
      if (isOnDashboard) {
        if (isLoggedIn) {
          return true;
        }
        return false; // redirect to signIn page
      } else if (isLoggedIn && isOnAuthPage) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;