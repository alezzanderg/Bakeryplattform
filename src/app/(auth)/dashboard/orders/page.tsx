import { OrdersPageContent } from "@/components/dashboard/orders-page-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getOrders } from "@/lib/dashboard/queries";

export default async function OrdersPage() {
  const orgId = await requireSubscribedOrg();
  const orders = orgId ? await getOrders(orgId) : [];

  return <OrdersPageContent orders={orders} />;
}
