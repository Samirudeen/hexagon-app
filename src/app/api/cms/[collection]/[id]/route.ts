import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCollectionItem,
  getCollectionItems,
  isValidCollection,
  updateCollectionItem,
} from "@/lib/portfolio-repo";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection, id } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
  }

  try {
    const payload = (await req.json()) as Record<string, unknown>;
    const ok = await updateCollectionItem(collection, numId, payload);
    if (!ok) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, items: await getCollectionItems(collection) });
  } catch (err) {
    console.error(`PATCH /api/cms/${collection}/${id} error:`, err);
    return NextResponse.json(
      { error: "Failed to update item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection, id } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
  }

  const ok = await deleteCollectionItem(collection, numId);
  if (!ok) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, items: await getCollectionItems(collection) });
}
