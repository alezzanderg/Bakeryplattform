import { apiOk, withApiOrg } from "@/lib/api/handler";
import { getAnalytics } from "@/lib/dashboard/queries";

export async function GET() {
  return withApiOrg(async ({ orgId }) => {
    return apiOk(await getAnalytics(orgId));
  });
}
