import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/portfolio-repo";

export async function GET() {
  try {
    const data = await getPortfolioData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GET /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to load portfolio data." },
      { status: 500 }
    );
  }
}
