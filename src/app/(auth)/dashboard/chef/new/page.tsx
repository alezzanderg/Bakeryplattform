import { notFound } from "next/navigation";

import { ChefRecipeForm } from "@/components/community/forms";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { requireMember } from "@/lib/billing/access";
import { getT } from "@/lib/i18n/server";

export default async function NewChefRecipePage() {
  const [{ isChef }, t] = await Promise.all([requireMember(), getT()]);
  if (!isChef) notFound();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Nueva publicación")}
        description={t("Una receta o un artículo. La verán todas las suscriptoras en cuanto la publiques.")}
      />
      <DashboardPanel>
        <DashboardPanelContent>
          <ChefRecipeForm />
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
