import Link from "next/link";
import { ClockIcon, PlusIcon, UtensilsCrossedIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getRecipes } from "@/lib/dashboard/queries";

export default async function RecipesPage() {
  const orgId = await getActiveOrganizationId();
  const recipes = orgId ? await getRecipes(orgId) : [];

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Recetas"
        description="Fichas técnicas y formulaciones de tus cakes."
        actions={
          <Button
            className="rounded-xl"
            render={<Link href="/dashboard/recipes/new" />}
          >
            <PlusIcon />
            Nueva receta de cake
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {recipes.map((recipe) => (
          <DashboardPanel key={recipe.id}>
            <DashboardPanelContent className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UtensilsCrossedIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium">{recipe.name}</h3>
                  <p className="text-sm text-muted-foreground">{recipe.category}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <ClockIcon className="size-3.5" />
                  {recipe.prepTime}
                </div>
                <span className="text-muted-foreground">Rinde: {recipe.yield}</span>
                <span className="text-muted-foreground">
                  {recipe.ingredients} ingredientes
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                render={<Link href={`/dashboard/recipes/${recipe.id}`} />}
              >
                Ver receta
              </Button>
            </DashboardPanelContent>
          </DashboardPanel>
        ))}
      </div>
    </DashboardPageContainer>
  );
}
