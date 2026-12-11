import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createMessage, getMessages } from "@/lib/portfolio-repo";
import {
  auditLog,
  checkRateLimit,
  getClientIp,
  isValidEmail,
  verifyOrigin,
} from "@/lib/security";

const MESSAGE_RATE_LIMIT_MAX = 5;
const MESSAGE_RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_MESSAGE_BODY_BYTES = 16 * 1024; // 16 KB

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const limitParam = Number(url.searchParams.get("limit") ?? 200);
    const offsetParam = Number(url.searchParams.get("offset") ?? 0);
    const messages = await getMessages({
      limit: Number.isFinite(limitParam) ? limitParam : 200,
      offset: Number.isFinite(offsetParam) ? offsetParam : 0,
    });
    return NextResponse.json(
      { messages },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/messages error:", err);
    return NextResponse.json(
      { error: "Failed to load messages." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const db = await getDb();
    const limit = await checkRateLimit(
      db,
      `msg:ip:${ip}`,
      MESSAGE_RATE_LIMIT_MAX,
      MESSAGE_RATE_LIMIT_WINDOW_MS
    );
    if (!limit.allowed) {
      auditLog("CONTACT_RATE_LIMITED", { ip });
      return NextResponse.json(
        { error: "Too many inquiries submitted. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_MESSAGE_BODY_BYTES) {
      return NextResponse.json(
        { error: "Message payload is too large." },
        { status: 413 }
      );
    }

    let body: {
      name?: unknown;
      email?: unknown;
      interest?: unknown;
      budget?: unknown;
      details?: unknown;
    };
    try {
      body = JSON.parse(rawText) as typeof body;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const interest = typeof body.interest === "string" ? body.interest.trim() : "";
    const budget = typeof body.budget === "string" ? body.budget.trim() : "";
    const details = typeof body.details === "string" ? body.details.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!details || details.length < 4) {
      return NextResponse.json(
        { error: "Please share a few details about your project." },
        { status: 400 }
      );
    }

    const message = await createMessage({
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      interest: interest.slice(0, 120),
      budget: budget.slice(0, 120),
      details: details.slice(0, 4000),
    });

    return NextResponse.json({ ok: true, id: message.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/messages error:", err);
    return NextResponse.json(
      { error: "Failed to submit message." },
      { status: 500 }
    );
  }
}
