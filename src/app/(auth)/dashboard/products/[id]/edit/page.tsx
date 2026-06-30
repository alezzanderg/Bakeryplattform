import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { ProductEditFormFields } from "@/components/dashboard/product-edit-form-fields";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { updateProduct } from "@/lib/dashboard/mutations";
import { getInventoryItems, getProductById } from "@/lib/dashboard/queries";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await getActiveOrganizationId();
  const [product, inventoryItems] = await Promise.all([
    orgId ? getProductById(orgId, id) : null,
    orgId ? getInventoryItems(orgId) : [],
  ]);

  if (!product) {
    notFound();
  }

  return (
    <DashboardPageContainer className="max-w-4xl">
      <Link
        href={`/dashboard/products/${id}`}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver al cake
      </Link>

      <DashboardPageHeader
        title="Editar cake"
        description={`Modifica la ficha y el desglose de costos de ${product.name}.`}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={updateProduct} className="space-y-6">
            <input type="hidden" name="id" value={product.id} />
            <ProductEditFormFields
              product={product}
              inventoryItems={inventoryItems}
              cancelHref={`/dashboard/products/${id}`}
            />
          </form>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
