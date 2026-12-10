import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteMessage, setMessageReadStatus } from "@/lib/portfolio-repo";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Invalid message id" }, { status: 400 });
  }

  const body = (await req.json()) as { isRead?: boolean };
  const ok = await setMessageReadStatus(numId, Boolean(body.isRead));
  if (!ok) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Invalid message id" }, { status: 400 });
  }

  const ok = await deleteMessage(numId);
  if (!ok) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
