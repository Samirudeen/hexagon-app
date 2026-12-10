import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createCollectionItem,
  getCollectionItems,
  isValidCollection,
  reorderCollection,
} from "@/lib/portfolio-repo";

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

  return NextResponse.json({ items: await getCollectionItems(collection) });
}

export async function POST(
  req: Request,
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
    const payload = (await req.json()) as Record<string, unknown>;
    const id = await createCollectionItem(collection, payload);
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
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  try {
    const body = (await req.json()) as { orderedIds?: number[] };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { error: "orderedIds array is required." },
        { status: 400 }
      );
    }
    await reorderCollection(
      collection,
      body.orderedIds.map((id) => Number(id)).filter((n) => Number.isInteger(n))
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
