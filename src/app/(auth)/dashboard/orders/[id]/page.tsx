import { notFound } from "next/navigation";

import { OrderDetailContent } from "@/components/dashboard/order-detail-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { cancelOrder, deleteOrder, updateOrderStatus } from "@/lib/dashboard/mutations";
import { getCustomers, getOrderById } from "@/lib/dashboard/queries";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await requireSubscribedOrg();
  const order = orgId ? await getOrderById(orgId, id) : null;

  if (!order) {
    notFound();
  }

  const customers = orgId ? await getCustomers(orgId) : [];
  const customer = customers.find((c) => c.name === order.customer) ?? null;

  return (
    <OrderDetailContent
      order={order}
      customer={customer}
      cancelAction={cancelOrder}
      deleteAction={deleteOrder}
      statusAction={updateOrderStatus}
    />
  );
}
