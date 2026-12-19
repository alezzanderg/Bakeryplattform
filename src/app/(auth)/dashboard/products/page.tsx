import { ProductsPageContent } from "@/components/dashboard/products-page-content";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getProducts } from "@/lib/dashboard/queries";

export default async function ProductsPage() {
  const orgId = await requireSubscribedOrg();
  const products = orgId ? await getProducts(orgId) : [];

  return <ProductsPageContent products={products} />;
}
