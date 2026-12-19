import { DashboardHomeContent } from "@/components/dashboard/dashboard-home-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getHomeData } from "@/lib/dashboard/queries";

export default async function DashboardPage() {
  const orgId = await requireSubscribedOrg();
  const { homeStats, recentOrders, topProducts } = orgId
    ? await getHomeData(orgId)
    : { homeStats: [], recentOrders: [], topProducts: [] };

  return (
    <DashboardHomeContent
      homeStats={homeStats}
      recentOrders={recentOrders}
      topProducts={topProducts}
    />
  );
}
