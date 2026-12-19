import Link from "next/link";
import { MailIcon, PhoneIcon, PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getCustomers } from "@/lib/dashboard/queries";
import { formatUsPhone } from "@/lib/format";
import { getT } from "@/lib/i18n/server";

export default async function CustomersPage() {
  const t = await getT();
  const orgId = await requireSubscribedOrg();
  const customers = orgId ? await getCustomers(orgId) : [];

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Clientes")}
        description={t("Base de clientes y historial de compras.")}
        actions={
          <Button
            className="rounded-xl"
            render={<Link href="/dashboard/customers/new" />}
          >
            <PlusIcon />
            {t("Añadir cliente")}
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {customers.map((customer) => (
          <DashboardPanel key={customer.id}>
            <DashboardPanelContent className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {customer.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <h3 className="font-medium">{customer.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {customer.orders}{" "}{t("pedidos · Último:")}{" "}{customer.lastOrder}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <MailIcon className="size-3.5 shrink-0" />
                  {customer.email}
                </p>
                <p className="flex items-center gap-2">
                  <PhoneIcon className="size-3.5 shrink-0" />
                  {formatUsPhone(customer.phone)}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                render={<Link href={`/dashboard/customers/${customer.id}`} />}
              >
                {t("Ver historial")}
              </Button>
            </DashboardPanelContent>
          </DashboardPanel>
        ))}
      </div>
    </DashboardPageContainer>
  );
}
