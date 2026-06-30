import { AnalyticsPageContent } from "@/components/dashboard/analytics-page-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getAnalytics } from "@/lib/dashboard/queries";

export default async function AnalyticsPage() {
  const orgId = await getActiveOrganizationId();
  const { analyticsStats, topProductsAnalytics } = orgId
    ? await getAnalytics(orgId)
    : { analyticsStats: [], topProductsAnalytics: [] };

  return (
    <AnalyticsPageContent
      analyticsStats={analyticsStats}
      topProductsAnalytics={topProductsAnalytics}
    />
  );
}
