import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getPortfolioData,
  sanitizeSettingValue,
  setSetting,
} from "@/lib/portfolio-repo";
import { verifyOrigin } from "@/lib/security";

type AllowedSettingKey =
  | "profile"
  | "sectionVisibility"
  | "awardsMeta"
  | "contactOptions";

const ALLOWED_KEYS = new Set<AllowedSettingKey>([
  "profile",
  "sectionVisibility",
  "awardsMeta",
  "contactOptions",
]);

export async function PUT(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      key?: unknown;
      value?: unknown;
    };

    if (
      typeof body.key !== "string" ||
      !ALLOWED_KEYS.has(body.key as AllowedSettingKey) ||
      typeof body.value !== "object" ||
      body.value === null ||
      Array.isArray(body.value)
    ) {
      return NextResponse.json(
        { error: "Invalid setting key or payload." },
        { status: 400 }
      );
    }

    const settingKey = body.key as AllowedSettingKey;
    const current = await getPortfolioData();
    const existing = current[settingKey] as unknown as Record<string, unknown>;
    const sanitized = sanitizeSettingValue(
      settingKey,
      existing,
      body.value as Record<string, unknown>
    );

    await setSetting(settingKey, sanitized);
    return NextResponse.json({ ok: true, data: await getPortfolioData() });
  } catch (err) {
    console.error("PUT /api/cms/settings error:", err);
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 500 }
    );
  }
}
