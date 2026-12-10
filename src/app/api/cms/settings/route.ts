import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getPortfolioData, setSetting } from "@/lib/portfolio-repo";

const ALLOWED_KEYS = new Set([
  "profile",
  "sectionVisibility",
  "awardsMeta",
  "contactOptions",
]);

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      key?: string;
      value?: Record<string, unknown>;
    };

    if (!body.key || !ALLOWED_KEYS.has(body.key) || typeof body.value !== "object" || body.value === null) {
      return NextResponse.json(
        { error: "Invalid setting key or payload." },
        { status: 400 }
      );
    }

    const current = await getPortfolioData();
    const existing = current[body.key as keyof typeof current];
    const merged =
      typeof existing === "object" && existing !== null && !Array.isArray(existing)
        ? { ...existing, ...body.value }
        : body.value;

    await setSetting(body.key, merged);
    return NextResponse.json({ ok: true, data: await getPortfolioData() });
  } catch (err) {
    console.error("PUT /api/cms/settings error:", err);
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 500 }
    );
  }
}
