import { getPortfolioData } from "@/lib/portfolio-repo";
import { CvDocument } from "@/components/cv/CvDocument";

export const dynamic = "force-dynamic";

export default function CvPage() {
  const data = getPortfolioData();
  return <CvDocument data={data} />;
}
