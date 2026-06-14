import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Route gating:
//   /account/** — must be signed in
//   /admin/**   — must be signed in AND role=ADMIN
// Plus: ADMIN users are pinned to the admin app — visiting customer-site
// pages like / or /checkout sends them to /admin so the two experiences
// stay cleanly separated.
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isAdminPath = pathname.startsWith("/admin");
  const isAccountPath = pathname.startsWith("/account");

  // Auth-gated areas
  if (isAccountPath || isAdminPath) {
    if (!session?.user) {
      const url = new URL("/login", req.nextUrl);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }

    if (isAdminPath && session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
  }

  // Pin admins to the admin app — they can't browse the customer site.
  // /login is allowed so they can sign out and sign back in.
  if (
    session?.user?.role === "ADMIN" &&
    !isAdminPath &&
    pathname !== "/login" &&
    pathname !== "/register"
  ) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  // API routes handle their own auth — the admin-pin redirect would
  // otherwise turn a PATCH/POST into a 307 to an HTML page.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|glasses|models|mediapipe).*)",
  ],
};
