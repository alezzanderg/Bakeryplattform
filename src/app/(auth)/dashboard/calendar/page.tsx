import { DeliveryCalendarContent } from "@/components/dashboard/delivery-calendar-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getOrders } from "@/lib/dashboard/queries";

export default async function CalendarPage() {
  const orgId = await getActiveOrganizationId();
  const orders = orgId ? await getOrders(orgId) : [];

  return <DeliveryCalendarContent orders={orders} />;
}
