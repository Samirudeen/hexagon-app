import { NextResponse } from "next/server";
import {
  getAdminSession,
  SESSION_COOKIE_NAME,
  signSessionToken,
  updateAdminCredentials,
} from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newEmail?: string;
      newPassword?: string;
    };

    if (!body.currentPassword) {
      return NextResponse.json(
        { error: "Current password is required." },
        { status: 400 }
      );
    }

    const result = await updateAdminCredentials(
      session.userId,
      body.currentPassword,
      body.newEmail,
      body.newPassword
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    const updatedEmail = result.email ?? session.email;
    const token = await signSessionToken({ userId: session.userId, email: updatedEmail });
    const res = NextResponse.json({ ok: true, email: updatedEmail });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
      secure: isHttps,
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
