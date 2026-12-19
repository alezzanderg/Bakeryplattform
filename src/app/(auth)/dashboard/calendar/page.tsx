import { DeliveryCalendarContent } from "@/components/dashboard/delivery-calendar-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getOrders } from "@/lib/dashboard/queries";

export default async function CalendarPage() {
  const orgId = await requireSubscribedOrg();
  const orders = orgId ? await getOrders(orgId) : [];

  return <DeliveryCalendarContent orders={orders} />;
}
