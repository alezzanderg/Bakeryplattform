import { apiOk, withApiOrg } from "@/lib/api/handler";
import { getHomeData } from "@/lib/dashboard/queries";

export async function GET() {
  return withApiOrg(async ({ orgId }) => {
    return apiOk(await getHomeData(orgId));
  });
}
