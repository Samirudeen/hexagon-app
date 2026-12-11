import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCollectionItem,
  getCollectionItems,
  isValidCollection,
  updateCollectionItem,
} from "@/lib/portfolio-repo";
import { verifyOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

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
    const payload = (await req.json()) as unknown;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }
    const ok = await updateCollectionItem(
      collection,
      numId,
      payload as Record<string, unknown>
    );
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
  req: Request,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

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
    const ok = await deleteCollectionItem(collection, numId);
    if (!ok) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, items: await getCollectionItems(collection) });
  } catch (err) {
    console.error(`DELETE /api/cms/${collection}/${id} error:`, err);
    return NextResponse.json(
      { error: "Failed to delete item." },
      { status: 500 }
    );
  }
}
