import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SettingsPageContent } from "@/components/dashboard/settings-page-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { auth, getCurrentUser } from "@/lib/auth/server";
import { getBakerySettings } from "@/lib/dashboard/queries";
import { sql } from "@/lib/db";
import { getMyRole } from "@/lib/settings/actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orgId = await getActiveOrganizationId();
  if (!orgId) redirect("/dashboard");

  const [accounts, role, bakery, [org]] = await Promise.all([
    auth.listAccounts(),
    getMyRole(orgId, user.id),
    getBakerySettings(orgId),
    sql`select name from neon_auth.organization where id = ${orgId}`,
  ]);
  const providers = (accounts.data ?? []).map((account) => account.providerId);

  return (
    <Suspense fallback={null}>
      <SettingsPageContent
        user={user}
        hasPassword={providers.includes("credential")}
        role={role}
        business={{
          name: (org?.name as string) ?? "",
          email: bakery?.businessEmail ?? "",
          phone: bakery?.businessPhone ?? "",
          address: bakery?.businessAddress ?? "",
          openTime: bakery?.openTime ?? "07:00",
          closeTime: bakery?.closeTime ?? "20:00",
        }}
      />
    </Suspense>
  );
}
