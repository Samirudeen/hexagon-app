import { headers } from "next/headers";
import { getPortfolioData } from "@/lib/portfolio-repo";
import { isValidTimezone } from "@/lib/security";
import type { VisitorEdgeContext } from "@/types/portfolio";
import { PortfolioApp } from "@/components/portfolio/PortfolioApp";

export const dynamic = "force-dynamic";

function decodeSafeHeader(raw: string | null, maxLen = 64): string {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw)
      .replace(/[\u0000-\u001F\u007F<>]/g, "")
      .trim()
      .slice(0, maxLen);
  } catch {
    return raw
      .replace(/[\u0000-\u001F\u007F<>]/g, "")
      .trim()
      .slice(0, maxLen);
  }
}

export default async function HomePage() {
  const [data, reqHeaders] = await Promise.all([getPortfolioData(), headers()]);

  const rawTz = decodeSafeHeader(reqHeaders.get("x-vercel-ip-timezone"), 64);
  const edgeContext: VisitorEdgeContext = {
    city: decodeSafeHeader(reqHeaders.get("x-vercel-ip-city"), 64),
    country: decodeSafeHeader(reqHeaders.get("x-vercel-ip-country"), 12),
    timezone: isValidTimezone(rawTz) ? rawTz : "",
  };

  return <PortfolioApp initialData={data} edgeContext={edgeContext} />;
}
