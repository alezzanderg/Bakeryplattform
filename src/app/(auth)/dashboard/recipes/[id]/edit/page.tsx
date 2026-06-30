import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { RecipeStepsEditor } from "@/components/dashboard/recipe-steps-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { updateRecipe } from "@/lib/dashboard/mutations";
import { getProducts, getRecipeWithProduct } from "@/lib/dashboard/queries";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await getActiveOrganizationId();
  const [result, products] = await Promise.all([
    orgId ? getRecipeWithProduct(orgId, id) : null,
    orgId ? getProducts(orgId) : [],
  ]);

  if (!result) {
    notFound();
  }

  const { recipe, product } = result;

  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href={`/dashboard/recipes/${id}`}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a la receta
      </Link>

      <DashboardPageHeader
        title="Editar receta"
        description={`Modifica la ficha técnica de ${recipe.name}.`}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={updateRecipe} className="grid gap-5 sm:grid-cols-2">
            <input type="hidden" name="id" value={recipe.id} />
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={recipe.name}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Input
                id="category"
                name="category"
                defaultValue={recipe.category}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yield">Rinde</Label>
              <Input
                id="yield"
                name="yield"
                defaultValue={recipe.yield}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prepTime">Tiempo de preparación</Label>
              <Input
                id="prepTime"
                name="prepTime"
                defaultValue={recipe.prepTime}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productId">Cake vinculado (opcional)</Label>
              <select
                id="productId"
                name="productId"
                className={selectClass}
                defaultValue={product?.id ?? ""}
              >
                <option value="">— Ninguno —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <RecipeStepsEditor initialSteps={recipe.steps} />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                Guardar cambios
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href={`/dashboard/recipes/${id}`} />}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
