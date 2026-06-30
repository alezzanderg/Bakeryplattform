import { ProductsPageContent } from "@/components/dashboard/products-page-content";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getProducts } from "@/lib/dashboard/queries";

export default async function ProductsPage() {
  const orgId = await getActiveOrganizationId();
  const products = orgId ? await getProducts(orgId) : [];

  return <ProductsPageContent products={products} />;
}
