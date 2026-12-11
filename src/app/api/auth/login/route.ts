import { NextResponse } from "next/server";
import {
  authenticateUser,
  MAX_PASSWORD_LENGTH,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  auditLog,
  checkRateLimit,
  getClientIp,
  isSecureRequest,
  verifyOrigin,
} from "@/lib/security";

const LOGIN_RATE_LIMIT_MAX = 5;
const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const db = await getDb();
    const ipLimit = await checkRateLimit(
      db,
      `login:ip:${ip}`,
      LOGIN_RATE_LIMIT_MAX * 2,
      LOGIN_RATE_LIMIT_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      auditLog("AUTH_LOGIN_RATE_LIMITED", { ip });
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSec) },
        }
      );
    }

    const body = (await req.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (email.length > 254 || password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const accountLimit = await checkRateLimit(
      db,
      `login:acct:${ip}:${email.toLowerCase()}`,
      LOGIN_RATE_LIMIT_MAX,
      LOGIN_RATE_LIMIT_WINDOW_MS
    );
    if (!accountLimit.allowed) {
      auditLog("AUTH_LOGIN_RATE_LIMITED", { ip, email: email.toLowerCase() });
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(accountLimit.retryAfterSec) },
        }
      );
    }

    const user = await authenticateUser(email, password);
    if (!user) {
      auditLog("AUTH_LOGIN_FAILED", { ip, email: email.toLowerCase() });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      tv: user.tokenVersion,
    });

    auditLog("AUTH_LOGIN_SUCCESS", { ip, userId: user.id, email: user.email });

    const res = NextResponse.json(
      { authenticated: true, email: user.email },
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
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
