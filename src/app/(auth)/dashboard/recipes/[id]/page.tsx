import { notFound } from "next/navigation";

import { RecipeDetailContent } from "@/components/dashboard/recipe-detail-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getRecipeWithProduct } from "@/lib/dashboard/queries";

export default async function RecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await requireSubscribedOrg();
  const result = orgId ? await getRecipeWithProduct(orgId, id) : null;

  if (!result) {
    notFound();
  }

  return (
    <RecipeDetailContent recipe={result.recipe} product={result.product} />
  );
}
