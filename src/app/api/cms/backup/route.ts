import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getPortfolioData,
  importPortfolioSnapshot,
  resetToDemoSeed,
} from "@/lib/portfolio-repo";
import type { PortfolioData } from "@/types/portfolio";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getPortfolioData();
  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="hexagon-portfolio-backup.json"',
    },
  });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      snapshot?: Partial<PortfolioData>;
    };

    if (body.action === "reset") {
      const data = await resetToDemoSeed();
      return NextResponse.json({ ok: true, data });
    }

    if (body.snapshot && typeof body.snapshot === "object") {
      const data = await importPortfolioSnapshot(body.snapshot);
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
