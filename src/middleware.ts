import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const role = (token.role as string) || "SHOP_OWNER";
    const isActive = token.isActive as boolean;
    const shopId = token.shopId as string | null;
    const planExpiryStr = token.planExpiry as string | null;
    const planExpiry = planExpiryStr ? new Date(planExpiryStr) : null;
    const isExpired = !planExpiry || new Date() > planExpiry;

    // 1. SUPERADMIN completely bypasses all subscription, expiry, and onboarding guards
    if (role === "SUPERADMIN") {
      if (path === "/account-locked") {
        return NextResponse.redirect(new URL("/superadmin", req.url));
      }
      return NextResponse.next();
    }

    // 2. Super Admin Route Protection (only SUPERADMIN can access /superadmin)
    if (path.startsWith("/superadmin")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 3. Locked Account Protection (redirect active non-expired users back to dashboard)
    if (path === "/account-locked") {
      if (isActive && !isExpired) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return NextResponse.next();
    }

    // 4. Shop Owner Onboarding Check (User has no shopId yet)
    if (!shopId) {
      if (!path.startsWith("/onboarding")) {
        return NextResponse.redirect(new URL("/onboarding", req.url));
      }
      return NextResponse.next();
    }

    // 5. Shop Owner trying to visit /onboarding after already having a shop
    if (shopId && path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 6. Shop Owner Dashboard Protection (Check active status & expiry)
    if (path.startsWith("/dashboard")) {
      if (!isActive || isExpired) {
        return NextResponse.redirect(new URL("/account-locked", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/superadmin/:path*", "/onboarding/:path*", "/account-locked"],
};

