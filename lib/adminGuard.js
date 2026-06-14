import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Shared guard for /api/admin/* routes. Returns null when the caller is
// allowed; otherwise a ready-to-return NextResponse.
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      response: NextResponse.json({ error: "Not signed in." }, { status: 401 }),
      session: null,
    };
  }
  if (session.user.role !== "ADMIN") {
    return {
      response: NextResponse.json({ error: "Not authorized." }, { status: 403 }),
      session,
    };
  }
  return { response: null, session };
}
