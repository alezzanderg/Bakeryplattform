import { AnalyticsPageContent } from "@/components/dashboard/analytics-page-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getAnalytics } from "@/lib/dashboard/queries";

export default async function AnalyticsPage() {
  const orgId = await requireSubscribedOrg();
  const { analyticsStats, topProductsAnalytics, weeklySales } = orgId
    ? await getAnalytics(orgId)
    : { analyticsStats: [], topProductsAnalytics: [], weeklySales: [] };

  return (
    <AnalyticsPageContent
      analyticsStats={analyticsStats}
      topProductsAnalytics={topProductsAnalytics}
      weeklySales={weeklySales}
    />
  );
}
