import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getPortfolioData,
  importPortfolioSnapshot,
  resetToDemoSeed,
} from "@/lib/portfolio-repo";
import { auditLog, getClientIp, verifyOrigin } from "@/lib/security";
import type { PortfolioData } from "@/types/portfolio";

const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getPortfolioData();
    auditLog("CMS_BACKUP_EXPORTED", {
      ip: getClientIp(req),
      userId: session.userId,
      email: session.email,
    });
    return new NextResponse(JSON.stringify(data, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="hexagon-portfolio-backup.json"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("GET /api/cms/backup error:", err);
    return NextResponse.json(
      { error: "Failed to export backup." },
      { status: 500 }
    );
  }
}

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
    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_BACKUP_BYTES) {
      return NextResponse.json(
        { error: "Backup payload exceeds 2MB limit." },
        { status: 413 }
      );
    }

    const body = JSON.parse(rawText) as {
      action?: unknown;
      snapshot?: unknown;
    };

    if (body.action === "reset") {
      const data = await resetToDemoSeed();
      auditLog("CMS_BACKUP_RESET_TO_SEED", {
        ip,
        userId: session.userId,
        email: session.email,
      });
      return NextResponse.json({ ok: true, data });
    }

    if (
      body.snapshot &&
      typeof body.snapshot === "object" &&
      !Array.isArray(body.snapshot)
    ) {
      const data = await importPortfolioSnapshot(
        body.snapshot as Partial<PortfolioData>
      );
      auditLog("CMS_BACKUP_IMPORTED", {
        ip,
        userId: session.userId,
        email: session.email,
      });
      return NextResponse.json({ ok: true, data });
    }

    return NextResponse.json({ error: "Invalid backup action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/cms/backup error:", err);
    return NextResponse.json(
      { error: "Failed to restore backup." },
      { status: 500 }
    );
  }
}
