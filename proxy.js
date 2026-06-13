import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Gate /account/** and /admin/** behind a session.
// /admin/** additionally requires role=ADMIN.
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isAccount = pathname.startsWith("/account");
  const isAdmin = pathname.startsWith("/admin");

  if (!isAccount && !isAdmin) return NextResponse.next();

  if (!session?.user) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (isAdmin && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
