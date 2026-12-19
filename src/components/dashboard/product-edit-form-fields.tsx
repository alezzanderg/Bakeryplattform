"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  ProductComponentsEditor,
  rowsToProductComponents,
  type ComponentRow,
} from "@/components/dashboard/product-components-editor";
import { ProductIngredientsTable } from "@/components/dashboard/product-ingredients-table";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { InventoryItem, Product } from "@/lib/dashboard/types";
import { useT } from "@/lib/i18n/client";

type ProductEditFormFieldsProps = {
  product: Product;
  inventoryItems: InventoryItem[];
  cancelHref: string;
};

export function ProductEditFormFields({
  product,
  inventoryItems,
  cancelHref,
}: ProductEditFormFieldsProps) {
  const t = useT();
  const { settings } = useAppSettings();

  const ingredientsInventory = useMemo(
    () => inventoryItems.filter((item) => item.kind === "ingredient"),
    [inventoryItems],
  );
  const packagingInventory = useMemo(
    () => inventoryItems.filter((item) => item.kind === "packaging"),
    [inventoryItems],
  );

  const [salePrice, setSalePrice] = useState(product.salePrice);
  const [productionTimeMinutes, setProductionTimeMinutes] = useState(
    product.productionTimeMinutes,
  );
  const [ingredientRows, setIngredientRows] = useState<ComponentRow[]>(() =>
    product.ingredients.map((component) => ({
      id: crypto.randomUUID(),
      inventoryItemId: component.inventoryItemId,
      quantity: component.quantity,
    })),
  );
  const [packagingRows, setPackagingRows] = useState<ComponentRow[]>(() =>
    product.packaging.map((component) => ({
      id: crypto.randomUUID(),
      inventoryItemId: component.inventoryItemId,
      quantity: component.quantity,
    })),
  );

  const previewProduct = useMemo<Product>(
    () => ({
      ...product,
      salePrice,
      productionTimeMinutes,
      ingredients: rowsToProductComponents(ingredientRows, inventoryItems),
      packaging: rowsToProductComponents(packagingRows, inventoryItems),
    }),
    [
      product,
      salePrice,
      productionTimeMinutes,
      ingredientRows,
      packagingRows,
      inventoryItems,
    ],
  );

  return (
    <>
      <section className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">{t("Nombre")}</Label>
          <Input
            id="name"
            name="name"
            required
            defaultValue={product.name}
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">{t("Categoría")}</Label>
          <Input
            id="category"
            name="category"
            defaultValue={product.category}
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="salePrice">{t("Precio de venta")}</Label>
          <Input
            id="salePrice"
            name="salePrice"
            type="number"
            step="0.01"
            min="0"
            required
            value={salePrice}
            onChange={(event) => setSalePrice(Number(event.target.value) || 0)}
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock">{t("Stock")}</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            defaultValue={product.stock}
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="productionTimeMinutes">{t("Tiempo de producción (min)")}</Label>
          <Input
            id="productionTimeMinutes"
            name="productionTimeMinutes"
            type="number"
            min="0"
            value={productionTimeMinutes}
            onChange={(event) =>
              setProductionTimeMinutes(Number(event.target.value) || 0)
            }
            className="h-10 rounded-xl"
          />
          <p className="text-xs text-muted-foreground">
            {t("Afecta al coste de mano de obra (")}{settings.hourlyLaborRate}{" "}
            {settings.currency}/h).
          </p>
        </div>
        <label className="flex items-center gap-2 self-end pb-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product.active}
            className="size-4 rounded border-input accent-primary"
          />
          <span className="text-sm font-medium">{t("Activo (disponible para la venta)")}</span>
        </label>
      </section>

      <section className="space-y-6 rounded-2xl border border-border/60 bg-card p-5">
        <div>
          <h3 className="text-base font-semibold">{t("Desglose de costos")}</h3>
          <p className="text-sm text-muted-foreground">
            {t("Ingredientes, empaque y mano de obra. El margen se calcula con el precio de venta.")}
          </p>
        </div>

        <ProductComponentsEditor
          kind="ingredient"
          title={t("Ingredientes")}
          description={t("Materias primas por unidad producida.")}
          inventoryItems={ingredientsInventory}
          initialComponents={product.ingredients}
          onChange={setIngredientRows}
        />

        <ProductComponentsEditor
          kind="packaging"
          title={t("Empaquetado")}
          description={t("Materiales de presentación y entrega.")}
          inventoryItems={packagingInventory}
          initialComponents={product.packaging}
          onChange={setPackagingRows}
        />

        <div className="border-t border-border/60 pt-5">
          <p className="mb-3 text-sm font-medium">{t("Vista previa del desglose")}</p>
          <ProductIngredientsTable product={previewProduct} />
        </div>
      </section>

      <div className="flex items-center gap-2">
        <Button type="submit" className="rounded-xl">
          {t("Guardar cambios")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="rounded-xl"
          render={<Link href={cancelHref} />}
        >
          {t("Cancelar")}
        </Button>
      </div>
    </>
  );
}
