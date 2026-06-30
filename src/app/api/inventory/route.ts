import { apiOk, withApiOrg } from "@/lib/api/handler";
import { getInventoryItems } from "@/lib/dashboard/queries";

export async function GET() {
  return withApiOrg(async ({ orgId }) => {
    return apiOk(await getInventoryItems(orgId));
  });
}
