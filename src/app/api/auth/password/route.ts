import { NextResponse } from "next/server";
import {
  getAdminSession,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  updateAdminCredentials,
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

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(req);

  try {
    const body = (await req.json()) as {
      currentPassword?: unknown;
      newEmail?: unknown;
      newPassword?: unknown;
    };

    if (typeof body.currentPassword !== "string" || !body.currentPassword) {
      return NextResponse.json(
        { error: "Current password is required." },
        { status: 400 }
      );
    }

    const newEmail = typeof body.newEmail === "string" ? body.newEmail : undefined;
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : undefined;

    const result = await updateAdminCredentials(
      session.userId,
      body.currentPassword,
      newEmail,
      newPassword
    );

    if (!result.ok) {
      auditLog("AUTH_CREDENTIALS_UPDATE_FAILED", {
        ip,
        userId: session.userId,
        reason: result.error,
      });
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const updatedEmail = result.email ?? session.email;
    const tokenVersion = result.tokenVersion ?? session.tv + 1;
    const token = await signSessionToken({
      userId: session.userId,
      email: updatedEmail,
      tv: tokenVersion,
    });

    auditLog("AUTH_CREDENTIALS_UPDATED", {
      ip,
      userId: session.userId,
      emailChanged: updatedEmail !== session.email,
      passwordChanged: Boolean(newPassword && newPassword.length > 0),
    });

    const res = NextResponse.json(
      { ok: true, email: updatedEmail },
      { headers: { "Cache-Control": "no-store" } }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
      secure: isSecureRequest(req),
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/password error:", err);
    return NextResponse.json(
      { error: "Failed to update credentials." },
      { status: 500 }
    );
  }
}
