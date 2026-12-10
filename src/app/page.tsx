import { getPortfolioData } from "@/lib/portfolio-repo";
import { PortfolioApp } from "@/components/portfolio/PortfolioApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const data = getPortfolioData();
  return <PortfolioApp initialData={data} />;
}
