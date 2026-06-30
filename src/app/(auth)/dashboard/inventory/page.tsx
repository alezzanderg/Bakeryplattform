import { InventoryPageContent } from "@/components/dashboard/inventory-page-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { deleteInventoryItem } from "@/lib/dashboard/mutations";
import { getInventoryItems } from "@/lib/dashboard/queries";

export default async function InventoryPage() {
  const orgId = await getActiveOrganizationId();
  const inventoryItems = orgId ? await getInventoryItems(orgId) : [];

  return (
    <InventoryPageContent
      inventoryItems={inventoryItems}
      deleteAction={deleteInventoryItem}
    />
  );
}
