import { NextResponse } from "next/server";
import {
  getAdminSession,
  revokeUserSessions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import {
  auditLog,
  getClientIp,
  isSecureRequest,
  verifyOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  try {
    const session = await getAdminSession();
    if (session) {
      await revokeUserSessions(session.userId);
      auditLog("AUTH_LOGOUT", {
        ip: getClientIp(req),
        userId: session.userId,
        email: session.email,
      });
    }
  } catch (err) {
    console.error("POST /api/auth/logout revoke error:", err);
  }

  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
    secure: isSecureRequest(req),
  });
  return res;
}
