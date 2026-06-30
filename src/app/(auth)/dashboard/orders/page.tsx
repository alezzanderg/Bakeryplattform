import { OrdersPageContent } from "@/components/dashboard/orders-page-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getOrders } from "@/lib/dashboard/queries";

export default async function OrdersPage() {
  const orgId = await getActiveOrganizationId();
  const orders = orgId ? await getOrders(orgId) : [];

  return <OrdersPageContent orders={orders} />;
}
