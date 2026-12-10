import { getPortfolioData } from "@/lib/portfolio-repo";
import { CvDocument } from "@/components/cv/CvDocument";

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const data = await getPortfolioData();
  return <CvDocument data={data} />;
}
