import type { Product, ProductComponent } from "@/lib/dashboard/types";
import {
  DEFAULT_SETTINGS,
  createFormatters,
  type AppSettings,
} from "@/lib/dashboard/settings";

export type ProductIngredientLine = {
  ingredient: { inventoryItemId: string; quantity: number };
  item: { name: string; unit: string; unitCost: number };
  lineCost: number;
};

export type ProductCostSummary = {
  lines: ProductIngredientLine[];
  packagingLines: ProductIngredientLine[];
  ingredientsCost: number;
  packagingCost: number;
  laborCost: number;
  productionTimeMinutes: number;
  hourlyLaborRate: number;
  totalCost: number;
  salePrice: number;
  margin: number;
  marginPercent: number;
};

const defaultFormatters = createFormatters(DEFAULT_SETTINGS);

export function formatCurrency(value: number, settings?: AppSettings): string {
  return settings
    ? createFormatters(settings).formatCurrency(value)
    : defaultFormatters.formatCurrency(value);
}

export function formatQuantity(
  quantity: number,
  unit: string,
  settings?: AppSettings,
): string {
  return settings
    ? createFormatters(settings).formatQuantity(quantity, unit)
    : defaultFormatters.formatQuantity(quantity, unit);
}

export function calculateLaborCost(
  productionTimeMinutes: number,
  hourlyLaborRate: number,
): number {
  return (productionTimeMinutes / 60) * hourlyLaborRate;
}

function buildLines(components: ProductComponent[]): ProductIngredientLine[] {
  return components.map((component) => ({
    ingredient: {
      inventoryItemId: component.inventoryItemId,
      quantity: component.quantity,
    },
    item: {
      name: component.name,
      unit: component.unit,
      unitCost: component.unitCost,
    },
    lineCost: component.quantity * component.unitCost,
  }));
}

export function calculateProductCost(
  product: Product,
  hourlyLaborRate: number = DEFAULT_SETTINGS.hourlyLaborRate,
): ProductCostSummary {
  const lines = buildLines(product.ingredients);
  const packagingLines = buildLines(product.packaging ?? []);

  const ingredientsCost = lines.reduce((sum, line) => sum + line.lineCost, 0);
  const packagingCost = packagingLines.reduce(
    (sum, line) => sum + line.lineCost,
    0,
  );
  const laborCost = calculateLaborCost(
    product.productionTimeMinutes,
    hourlyLaborRate,
  );
  const totalCost = ingredientsCost + packagingCost + laborCost;
  const margin = product.salePrice - totalCost;
  const marginPercent =
    product.salePrice > 0 ? (margin / product.salePrice) * 100 : 0;

  return {
    lines,
    packagingLines,
    ingredientsCost,
    packagingCost,
    laborCost,
    productionTimeMinutes: product.productionTimeMinutes,
    hourlyLaborRate,
    totalCost,
    salePrice: product.salePrice,
    margin,
    marginPercent,
  };
}
