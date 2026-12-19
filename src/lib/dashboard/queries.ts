import { sql } from "@/lib/db";
import type {
  AnalyticsStat,
  Customer,
  Fulfillment,
  HomeStat,
  HomeTopProduct,
  InventoryItem,
  Order,
  OrderStatus,
  Product,
  ProductComponent,
  Recipe,
  TopProductAnalytics,
} from "@/lib/dashboard/types";
import { weeklyRevenue, type WeeklyRevenue } from "./weekly-revenue";

const num = (value: unknown) => Number(value ?? 0);

function toDateKey(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function toIso(value: unknown): string {
  if (!value) return "";
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function todayKey(): string {
  return toDateKey(new Date());
}

// ========================= Ajustes de pastelería ============================

export type BakerySettings = {
  organizationId: string;
  currency: string;
  locale: string;
  weightUnit: string;
  hourlyLaborRate: number;
  timezone: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  openTime: string;
  closeTime: string;
};

export async function getBakerySettings(
  orgId: string,
): Promise<BakerySettings | null> {
  const [row] = await sql`
    select * from public.bakery_settings where organization_id = ${orgId}`;
  if (!row) return null;
  return {
    organizationId: row.organization_id as string,
    currency: row.currency as string,
    locale: row.locale as string,
    weightUnit: row.weight_unit as string,
    hourlyLaborRate: num(row.hourly_labor_rate),
    timezone: row.timezone as string,
    businessEmail: (row.business_email as string) ?? "",
    businessPhone: (row.business_phone as string) ?? "",
    businessAddress: (row.business_address as string) ?? "",
    openTime: (row.open_time as string) ?? "07:00",
    closeTime: (row.close_time as string) ?? "20:00",
  };
}

// ============================ Inventario ====================================

export async function getInventoryItems(orgId: string): Promise<InventoryItem[]> {
  const rows = await sql`
    select * from public.inventory_items
    where organization_id = ${orgId} and deleted_at is null
    order by kind, name`;
  return rows.map(mapInventoryItem);
}

export async function getInventoryItemById(
  orgId: string,
  id: string,
): Promise<InventoryItem | null> {
  const [row] = await sql`
    select * from public.inventory_items
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;
  return row ? mapInventoryItem(row) : null;
}

function mapInventoryItem(r: Record<string, unknown>): InventoryItem {
  return {
    id: r.id as string,
    name: r.name as string,
    unit: r.unit as string,
    quantity: num(r.quantity),
    minStock: num(r.min_stock),
    supplier: (r.supplier as string) ?? "",
    unitCost: num(r.unit_cost),
    kind: r.kind === "packaging" ? "packaging" : "ingredient",
  };
}

// ============================== Productos ===================================

export async function getProducts(orgId: string): Promise<Product[]> {
  const [products, components] = await Promise.all([
    sql`select * from public.products
        where organization_id = ${orgId} and deleted_at is null
        order by name`,
    sql`
      select pc.product_id, pc.inventory_item_id, pc.quantity, pc.kind,
             ii.name, ii.unit, ii.unit_cost
      from public.product_components pc
      join public.inventory_items ii on ii.id = pc.inventory_item_id
      where pc.organization_id = ${orgId}
        and ii.deleted_at is null`,
  ]);

  const byProduct = new Map<string, { ing: ProductComponent[]; pkg: ProductComponent[] }>();
  for (const c of components) {
    const entry = byProduct.get(c.product_id as string) ?? { ing: [], pkg: [] };
    const comp: ProductComponent = {
      inventoryItemId: c.inventory_item_id as string,
      name: c.name as string,
      unit: c.unit as string,
      unitCost: num(c.unit_cost),
      quantity: num(c.quantity),
    };
    if (c.kind === "packaging") entry.pkg.push(comp);
    else entry.ing.push(comp);
    byProduct.set(c.product_id as string, entry);
  }

  return products.map((p) => ({
    id: p.id as string,
    name: p.name as string,
    category: (p.category as string) ?? "",
    salePrice: num(p.sale_price),
    stock: num(p.stock),
    active: Boolean(p.active),
    productionTimeMinutes: num(p.production_time_minutes),
    ingredients: byProduct.get(p.id as string)?.ing ?? [],
    packaging: byProduct.get(p.id as string)?.pkg ?? [],
  }));
}

export async function getProductById(
  orgId: string,
  id: string,
): Promise<Product | null> {
  const products = await getProducts(orgId);
  return products.find((p) => p.id === id) ?? null;
}

// =============================== Recetas ====================================

export async function getRecipes(orgId: string): Promise<Recipe[]> {
  const rows = await sql`
    select r.*,
      (select count(*) from public.product_components pc
        where pc.product_id = r.product_id and pc.kind = 'ingredient') as ing_count,
      (select array_agg(rs.instruction order by rs.position)
        from public.recipe_steps rs
        where rs.recipe_id = r.id) as step_list
    from public.recipes r
    where r.organization_id = ${orgId} and r.deleted_at is null
    order by r.name`;
  return rows.map(mapRecipe);
}

function mapRecipe(r: Record<string, unknown>): Recipe {
  const fromTable = Array.isArray(r.step_list)
    ? (r.step_list as string[]).filter(Boolean)
    : [];
  const legacy = Array.isArray(r.steps) ? (r.steps as string[]) : [];
  return {
    id: r.id as string,
    name: r.name as string,
    category: (r.category as string) ?? "",
    yield: (r.yield as string) ?? "",
    prepTime: (r.prep_time as string) ?? "",
    ingredients: num(r.ing_count),
    steps: fromTable.length > 0 ? fromTable : legacy,
  };
}

export async function getRecipeWithProduct(
  orgId: string,
  id: string,
): Promise<{ recipe: Recipe; product: Product | null } | null> {
  const [row] = await sql`
    select r.*,
      (select count(*) from public.product_components pc
        where pc.product_id = r.product_id and pc.kind = 'ingredient') as ing_count,
      (select array_agg(rs.instruction order by rs.position)
        from public.recipe_steps rs
        where rs.recipe_id = r.id) as step_list
    from public.recipes r
    where r.organization_id = ${orgId} and r.id = ${id} and r.deleted_at is null`;
  if (!row) return null;
  const product = row.product_id
    ? await getProductById(orgId, row.product_id as string)
    : null;
  return { recipe: mapRecipe(row), product };
}

// ============================== Clientes ====================================

export async function getCustomers(orgId: string): Promise<Customer[]> {
  const rows = await sql`
    select c.id, c.name, c.email, c.phone,
      count(o.id)::int as order_count,
      max(o.delivery_date)::text as last_date
    from public.customers c
    left join public.orders o on o.customer_id = c.id and o.deleted_at is null
    where c.organization_id = ${orgId} and c.deleted_at is null
    group by c.id, c.name, c.email, c.phone
    order by c.name`;
  return rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    email: (r.email as string) ?? "",
    phone: (r.phone as string) ?? "",
    orders: num(r.order_count),
    lastOrder: r.last_date ? toDateKey(r.last_date) : "—",
  }));
}

export async function getCustomerWithOrders(
  orgId: string,
  id: string,
): Promise<{ customer: Customer; orders: Order[] } | null> {
  const [c] = await sql`
    select * from public.customers
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;
  if (!c) return null;
  const orderRows = await sql.query(
    `select ${ORDER_SELECT} ${ORDER_FROM} and o.customer_id = $2 order by o.created_at desc`,
    [orgId, id],
  );
  const orders = orderRows.map(mapOrder);
  const customer: Customer = {
    id: c.id as string,
    name: c.name as string,
    email: (c.email as string) ?? "",
    phone: (c.phone as string) ?? "",
    orders: orders.length,
    lastOrder: orders[0] ? orders[0].deliveryDate : "—",
  };
  return { customer, orders };
}

// =============================== Pedidos ====================================

function mapOrder(r: Record<string, unknown>): Order {
  return {
    id: r.id as string,
    code: r.code as string,
    customer: r.customer_name as string,
    items: r.items as string,
    total: num(r.total),
    status: r.status as OrderStatus,
    date: toIso(r.created_at),
    deliveryDate: toDateKey(r.delivery_date),
    deliveryTime: (r.delivery_time as string) ?? "",
    fulfillment: r.fulfillment as Fulfillment,
    deposit: num(r.deposit),
  };
}

const ORDER_SELECT = `
  o.id,
  o.code,
  o.customer_name,
  coalesce(nullif((
    select string_agg(
      case
        when ol.quantity > 1 then ol.description || ' x' || trim(to_char(ol.quantity, 'FM999990.##'))
        else ol.description
      end,
      ', ' order by ol.position
    )
    from public.order_lines ol
    where ol.order_id = o.id
  ), ''), o.items) as items,
  o.total,
  o.deposit,
  o.status::text as status,
  o.fulfillment::text as fulfillment,
  o.delivery_date::text as delivery_date,
  o.delivery_time,
  o.created_at`;

const ORDER_FROM = `from public.orders o where o.organization_id = $1 and o.deleted_at is null`;

/** Nº de pedidos pendientes (no entregados ni cancelados) — para el badge del menú. */
export async function getPendingOrdersCount(orgId: string): Promise<number> {
  const rows = await sql`
    select count(*)::int as n from public.orders
    where organization_id = ${orgId}
      and deleted_at is null
      and status in ('Nuevo', 'En preparación', 'Listo')`;
  return num(rows[0]?.n);
}

export async function getOrders(orgId: string): Promise<Order[]> {
  const rows = await sql.query(
    `select ${ORDER_SELECT} ${ORDER_FROM} order by o.created_at desc`,
    [orgId],
  );
  return rows.map(mapOrder);
}

export async function getOrderById(
  orgId: string,
  id: string,
): Promise<Order | null> {
  const rows = await sql.query(
    `select ${ORDER_SELECT} ${ORDER_FROM} and o.id = $2`,
    [orgId, id],
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

// ============================ Inicio (home) =================================

export async function getHomeData(orgId: string): Promise<{
  homeStats: HomeStat[];
  recentOrders: Order[];
  topProducts: HomeTopProduct[];
}> {
  const [orders, products, customerCount] = await Promise.all([
    getOrders(orgId),
    getProducts(orgId),
    sql`select count(*)::int as n from public.customers
        where organization_id = ${orgId} and deleted_at is null`,
  ]);

  const today = todayKey();
  const todayOrders = orders.filter((o) => o.deliveryDate === today);
  const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const ready = orders.filter((o) => o.status === "Listo").length;
  const activeOrders = orders.filter(
    (o) => o.status !== "Entregado" && o.status !== "Cancelado",
  ).length;

  const homeStats: HomeStat[] = [
    { title: "Ventas de hoy", value: todaySales, format: "currency", change: "{n} entregas hoy", count: todayOrders.length },
    { title: "Pedidos activos", value: activeOrders, format: "number", change: "{n} listos para recoger", count: ready },
    { title: "Cakes del día", value: todayOrders.length, format: "number", change: "programados para hoy", count: 0 },
    { title: "Clientes recurrentes", value: num(customerCount[0]?.n), format: "number", change: "en tu base de clientes", count: 0 },
  ];

  const topProducts: HomeTopProduct[] = products
    .map((p) => ({
      name: p.name,
      sold: orders.filter((o) => o.items.includes(p.name)).length,
      trend: "",
    }))
    .filter((p) => p.sold > 0)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 3);

  return { homeStats, recentOrders: orders.slice(0, 3), topProducts };
}

// ============================= Estadísticas =================================

export async function getAnalytics(orgId: string): Promise<{
  analyticsStats: AnalyticsStat[];
  topProductsAnalytics: TopProductAnalytics[];
  weeklySales: WeeklyRevenue[];
}> {
  const [orders, products, customers] = await Promise.all([
    getOrders(orgId),
    getProducts(orgId),
    getCustomers(orgId),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const completed = orders.filter((o) => o.status === "Entregado").length;
  const avgTicket = orders.length ? totalRevenue / orders.length : 0;
  const repeatRate = customers.length
    ? (customers.filter((c) => c.orders > 1).length / customers.length) * 100
    : 0;

  const analyticsStats: AnalyticsStat[] = [
    { label: "Ingresos", value: totalRevenue, format: "currency", change: "" },
    { label: "Pedidos completados", value: completed, format: "number", change: "" },
    { label: "Ticket medio", value: avgTicket, format: "currency", change: "" },
    { label: "Tasa de repetición", value: repeatRate, format: "percent", change: "" },
  ];

  const withRevenue = products.map((p) => ({
    name: p.name,
    revenue: orders.filter((o) => o.items.includes(p.name)).length * p.salePrice,
  }));
  const revenueTotal = withRevenue.reduce((sum, p) => sum + p.revenue, 0) || 1;
  const topProductsAnalytics: TopProductAnalytics[] = withRevenue
    .map((p) => ({
      name: p.name,
      revenue: p.revenue,
      share: Math.round((p.revenue / revenueTotal) * 100),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);

  return {
    analyticsStats,
    topProductsAnalytics,
    weeklySales: weeklyRevenue(orders, new Date()),
  };
}
