import { DashboardHomeContent } from "@/components/dashboard/dashboard-home-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getHomeData } from "@/lib/dashboard/queries";

export default async function DashboardPage() {
  const orgId = await getActiveOrganizationId();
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
