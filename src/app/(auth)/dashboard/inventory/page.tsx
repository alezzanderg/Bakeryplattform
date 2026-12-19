import { InventoryPageContent } from "@/components/dashboard/inventory-page-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { deleteInventoryItem } from "@/lib/dashboard/mutations";
import { getInventoryItems } from "@/lib/dashboard/queries";

export default async function InventoryPage() {
  const orgId = await requireSubscribedOrg();
  const inventoryItems = orgId ? await getInventoryItems(orgId) : [];

  return (
    <InventoryPageContent
      inventoryItems={inventoryItems}
      deleteAction={deleteInventoryItem}
    />
  );
}
