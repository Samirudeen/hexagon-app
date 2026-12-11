import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createCollectionItem,
  getCollectionItems,
  isValidCollection,
  MAX_COLLECTION_BATCH_SIZE,
  reorderCollection,
} from "@/lib/portfolio-repo";
import { verifyOrigin } from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  try {
    return NextResponse.json(
      { items: await getCollectionItems(collection) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error(`GET /api/cms/${collection} error:`, err);
    return NextResponse.json(
      { error: "Failed to load collection." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  try {
    const payload = (await req.json()) as unknown;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }
    const id = await createCollectionItem(
      collection,
      payload as Record<string, unknown>
    );
    return NextResponse.json(
      { ok: true, id, items: await getCollectionItems(collection) },
      { status: 201 }
    );
  } catch (err) {
    console.error(`POST /api/cms/${collection} error:`, err);
    return NextResponse.json(
      { error: "Failed to create item." },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  try {
    const body = (await req.json()) as { orderedIds?: unknown };
    if (
      !Array.isArray(body.orderedIds) ||
      body.orderedIds.length > MAX_COLLECTION_BATCH_SIZE
    ) {
      return NextResponse.json(
        { error: "orderedIds array is required (max 500 items)." },
        { status: 400 }
      );
    }
    await reorderCollection(
      collection,
      body.orderedIds.map((id) => Number(id)).filter((n) => Number.isInteger(n) && n > 0)
    );
    return NextResponse.json({ ok: true, items: await getCollectionItems(collection) });
  } catch (err) {
    console.error(`PUT /api/cms/${collection} error:`, err);
    return NextResponse.json(
      { error: "Failed to reorder items." },
      { status: 500 }
    );
  }
}
