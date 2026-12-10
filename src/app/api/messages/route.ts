import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createMessage, getMessages } from "@/lib/portfolio-repo";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ messages: await getMessages() });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      interest?: string;
      budget?: string;
      details?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const interest = body.interest?.trim() ?? "";
    const budget = body.budget?.trim() ?? "";
    const details = body.details?.trim() ?? "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!details || details.length < 4) {
      return NextResponse.json(
        { error: "Please share a few details about your project." },
        { status: 400 }
      );
    }

    const message = await createMessage({
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      interest: interest.slice(0, 120),
      budget: budget.slice(0, 120),
      details: details.slice(0, 4000),
    });

    return NextResponse.json({ ok: true, id: message.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/messages error:", err);
    return NextResponse.json(
      { error: "Failed to submit message." },
      { status: 500 }
    );
  }
}
