import { apiOk, withApiOrg } from "@/lib/api/handler";
import { getOrders } from "@/lib/dashboard/queries";

export async function GET() {
  return withApiOrg(async ({ orgId }) => {
    return apiOk(await getOrders(orgId));
  });
}
