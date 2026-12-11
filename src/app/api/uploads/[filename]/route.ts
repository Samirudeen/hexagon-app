import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/db";

const SAFE_RASTER_EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename);

  if (!safeName || safeName === "." || safeName === ".." || safeName !== filename) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const resolvedUploadsDir = path.resolve(UPLOADS_DIR);
  const fullPath = path.resolve(resolvedUploadsDir, safeName);
  if (!fullPath.startsWith(resolvedUploadsDir + path.sep)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const stat = await fs.stat(fullPath);
    if (!stat.isFile()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const rasterMime = Object.hasOwn(SAFE_RASTER_EXT_TO_MIME, ext)
      ? SAFE_RASTER_EXT_TO_MIME[ext]
      : null;

    const data = await fs.readFile(fullPath);
    const headers: Record<string, string> = {
      "Content-Type": rasterMime ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=31536000, immutable",
    };

    if (!rasterMime) {
      headers["Content-Disposition"] = `attachment; filename="${safeName.replace(/"/g, "")}"`;
    }

    return new NextResponse(data, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
