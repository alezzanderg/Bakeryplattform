// Tipos de dominio de la app. Los datos provienen de Neon (ver queries.ts).

export type OrderStatus =
  | "Nuevo"
  | "En preparación"
  | "Listo"
  | "Entregado"
  | "Cancelado";

export type Fulfillment = "Recogida" | "Entrega";

export type ComponentKind = "ingredient" | "packaging";

export type Order = {
  id: string; // uuid
  code: string; // p. ej. "#1042"
  customer: string;
  items: string;
  total: number;
  status: OrderStatus;
  date: string; // etiqueta de creación
  deliveryDate: string; // YYYY-MM-DD
  deliveryTime: string;
  fulfillment: Fulfillment;
  deposit: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minStock: number;
  supplier: string;
  unitCost: number;
  kind: ComponentKind;
};

/** Componente de un cake (ingrediente o empaque) ya resuelto con su artículo. */
export type ProductComponent = {
  inventoryItemId: string;
  name: string;
  unit: string;
  unitCost: number;
  quantity: number;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  salePrice: number;
  stock: number;
  active: boolean;
  productionTimeMinutes: number;
  ingredients: ProductComponent[];
  packaging: ProductComponent[];
};

export type Recipe = {
  id: string;
  name: string;
  category: string;
  yield: string;
  prepTime: string;
  ingredients: number;
  steps: string[];
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  lastOrder: string;
};

export type StatFormat = "currency" | "number" | "percent";

export type AnalyticsStat = {
  label: string;
  value: number;
  format: StatFormat;
  change: string;
};

export type TopProductAnalytics = {
  name: string;
  revenue: number;
  share: number;
};

export type HomeStat = {
  title: string;
  value: number;
  format: StatFormat;
  change: string;
};

export type HomeTopProduct = {
  name: string;
  sold: number;
  trend: string;
};
