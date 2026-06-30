import { notFound } from "next/navigation";

import { CustomerDetailContent } from "@/components/dashboard/customer-detail-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getCustomerWithOrders } from "@/lib/dashboard/queries";

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await getActiveOrganizationId();
  const result = orgId ? await getCustomerWithOrders(orgId, id) : null;

  if (!result) {
    notFound();
  }

  return (
    <CustomerDetailContent customer={result.customer} orders={result.orders} />
  );
}
