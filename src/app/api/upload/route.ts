import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { UPLOADS_DIR } from "@/lib/db";
import {
  auditLog,
  detectImageMagicBytes,
  getClientIp,
  verifyOrigin,
} from "@/lib/security";

const ALLOWED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Use PNG, JPG, WEBP, or GIF." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageMagicBytes(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: "File contents do not match a valid PNG, JPG, WEBP, or GIF image." },
        { status: 400 }
      );
    }

    const baseName =
      path
        .basename(file.name, path.extname(file.name))
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 32) || "media";

    const uniqueId = crypto.randomUUID().slice(0, 8);
    const safeFileName = `${Date.now()}-${uniqueId}-${baseName}${detected.ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${safeFileName}`, buffer, {
        access: "public",
        contentType: detected.mime,
        addRandomSuffix: false,
      });

      auditLog("CMS_MEDIA_UPLOADED", {
        ip: getClientIp(req),
        userId: session.userId,
        storage: "blob",
        mime: detected.mime,
        bytes: buffer.length,
      });

      return NextResponse.json({
        ok: true,
        url: blob.url,
        filename: safeFileName,
      });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        { error: "Blob storage is not configured on this deployment." },
        { status: 500 }
      );
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const fullPath = path.join(UPLOADS_DIR, safeFileName);
    await fs.writeFile(fullPath, buffer);

    auditLog("CMS_MEDIA_UPLOADED", {
      ip: getClientIp(req),
      userId: session.userId,
      storage: "local",
      mime: detected.mime,
      bytes: buffer.length,
    });

    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${safeFileName}`,
      filename: safeFileName,
    });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
