import { notFound } from "next/navigation";

import { ProductDetailContent } from "@/components/dashboard/product-detail-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getProductById, getRecipes } from "@/lib/dashboard/queries";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await getActiveOrganizationId();
  const product = orgId ? await getProductById(orgId, id) : null;

  if (!product) {
    notFound();
  }

  const recipes = orgId ? await getRecipes(orgId) : [];
  const recipe = recipes.find((r) => r.name === product.name) ?? null;

  return <ProductDetailContent product={product} recipe={recipe} />;
}
