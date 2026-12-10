import { getPortfolioData } from "@/lib/portfolio-repo";
import { PortfolioApp } from "@/components/portfolio/PortfolioApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioApp initialData={data} />;
}
