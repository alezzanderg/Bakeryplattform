import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard";
import { CurrentUserProvider } from "@/components/dashboard/current-user-provider";
import { EnsureOrganization } from "@/components/dashboard/ensure-organization";
import { SettingsProvider } from "@/components/dashboard/settings-provider";
import {
  getActiveOrganizationId,
  needsOrganizationSessionSync,
} from "@/lib/auth/active-org";
import { listPendingOrganizationInvitations } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/server";
import { getPendingOrdersCount } from "@/lib/dashboard/queries";

// El layout lee la sesión (cookies) → debe renderizarse dinámicamente.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Verificación real en el servidor (el proxy solo hace el chequeo optimista).
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [orgId, needsSessionSync, pendingInvitations] = await Promise.all([
    getActiveOrganizationId(),
    needsOrganizationSessionSync(),
    listPendingOrganizationInvitations(),
  ]);
  const hasPendingInvitations = pendingInvitations.length > 0;
  const pendingOrders = orgId ? await getPendingOrdersCount(orgId) : 0;
  const navBadges = pendingOrders
    ? { "/dashboard/orders": pendingOrders }
    : undefined;

  return (
    <CurrentUserProvider user={user}>
      <EnsureOrganization
        hasOrg={Boolean(orgId)}
        needsSessionSync={needsSessionSync}
        hasPendingInvitations={hasPendingInvitations}
      />
      <SettingsProvider>
        <DashboardShell navBadges={navBadges}>{children}</DashboardShell>
      </SettingsProvider>
    </CurrentUserProvider>
  );
}
