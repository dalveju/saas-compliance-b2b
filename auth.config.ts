import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      const isOnLogin = nextUrl.pathname.startsWith("/login");
      const isForceChange = nextUrl.pathname.startsWith("/force-password-change");
      
      const mustChange = (auth?.user as any)?.mustChangePassword;

      if (isLoggedIn && mustChange && !isForceChange) {
        return Response.redirect(new URL("/force-password-change", nextUrl));
      }

      if (isLoggedIn && !mustChange && isForceChange) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      const role = (auth?.user as any)?.role;

      if (isLoggedIn && role === "SUPER_ADMIN" && isOnDashboard) {
        return Response.redirect(new URL("/super-admin", nextUrl));
      }

      const isOnAdmin = nextUrl.pathname.startsWith("/dashboard/admin");
      if (isLoggedIn && role !== "GESTOR" && isOnAdmin) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      const isOnSuperAdmin = nextUrl.pathname.startsWith("/super-admin");
      if (isLoggedIn && role !== "SUPER_ADMIN" && isOnSuperAdmin) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      if (isOnDashboard || isOnSuperAdmin) {
        if (isLoggedIn) return true;
        return false; // Redirect unauthenticated users to login page
      } else if (isLoggedIn && isOnLogin) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.tenantId = user.tenantId;
        token.role = user.role;
        token.mustChangePassword = (user as any).mustChangePassword;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.tenantId = token.tenantId as string;
        session.user.role = token.role as string;
        (session.user as any).mustChangePassword = token.mustChangePassword;
      }
      return session;
    },
  },
  providers: [], // Add providers in auth.ts
} satisfies NextAuthConfig;
