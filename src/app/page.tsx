import { getSiteOverview } from "@/lib/queries";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const overview = await getSiteOverview();
  return <HomeClient data={overview} />;
}
