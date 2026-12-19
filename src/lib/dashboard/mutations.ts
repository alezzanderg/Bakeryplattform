"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ensureOrganization } from "@/lib/auth/actions";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { orgHasAccess } from "@/lib/billing/access";
import { sql } from "@/lib/db";

async function requireOrg(): Promise<string> {
  let orgId = await getActiveOrganizationId();
  if (!orgId) {
    const ensured = await ensureOrganization();
    orgId = ensured.orgId;
  }
  if (!orgId) {
    throw new Error("No se pudo resolver la pastelería del usuario.");
  }
  if (!(await orgHasAccess(orgId))) redirect("/dashboard/billing");
  return orgId;
}

const str = (v: FormDataEntryValue | null) => (v == null ? "" : String(v)).trim();
const numOr = (v: FormDataEntryValue | null, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

function parseSteps(formData: FormData): string[] {
  return formData
    .getAll("steps")
    .map((step) => str(step))
    .filter(Boolean);
}

function parseProductComponents(formData: FormData) {
  const kinds = formData.getAll("componentKind");
  const ids = formData.getAll("componentInventoryItemId");
  const quantities = formData.getAll("componentQuantity");

  const components: Array<{
    kind: "ingredient" | "packaging";
    inventoryItemId: string;
    quantity: number;
  }> = [];

  for (let i = 0; i < kinds.length; i++) {
    const inventoryItemId = str(ids[i]);
    const quantity = numOr(quantities[i]);
    if (!inventoryItemId || quantity <= 0) continue;
    components.push({
      kind: str(kinds[i]) === "packaging" ? "packaging" : "ingredient",
      inventoryItemId,
      quantity,
    });
  }

  return components;
}

async function syncRecipeSteps(
  orgId: string,
  recipeId: string,
  steps: string[],
): Promise<void> {
  await sql`
    delete from public.recipe_steps
    where organization_id = ${orgId} and recipe_id = ${recipeId}`;

  for (let i = 0; i < steps.length; i++) {
    await sql`
      insert into public.recipe_steps
        (organization_id, recipe_id, position, instruction)
      values
        (${orgId}, ${recipeId}, ${i + 1}, ${steps[i]})`;
  }
}

async function insertOrderLine(
  orgId: string,
  orderId: string,
  description: string,
  total: number,
): Promise<void> {
  if (!description) return;
  await sql`
    insert into public.order_lines
      (organization_id, order_id, description, quantity, unit_price, line_total, position)
    values
      (${orgId}, ${orderId}, ${description}, 1, ${total}, ${total}, 1)`;
}

// ================================ Clientes ==================================

export async function createCustomer(formData: FormData) {
  const orgId = await requireOrg();
  await sql`
    insert into public.customers (organization_id, name, email, phone)
    values (${orgId}, ${str(formData.get("name"))}, ${str(formData.get("email"))},
            ${str(formData.get("phone"))})`;
  revalidatePath("/dashboard/customers");
  redirect("/dashboard/customers");
}

// ================================= Pedidos ==================================

export async function createOrder(formData: FormData) {
  const orgId = await requireOrg();
  const customerName = str(formData.get("customerName"));

  // Genera el siguiente código #NNNN.
  const codeRows = await sql`
    select coalesce(max(nullif(regexp_replace(code, '[^0-9]', '', 'g'), '')::int), 1040) as m
    from public.orders where organization_id = ${orgId}`;
  const code = `#${numOr(codeRows[0]?.m, 1040) + 1}`;

  // Enlaza al cliente existente por nombre, si lo hay.
  const matched = await sql`
    select id from public.customers
    where organization_id = ${orgId}
      and name = ${customerName}
      and deleted_at is null
    limit 1`;
  const customerId = matched[0]?.id ?? null;

  const items = str(formData.get("items"));
  const total = numOr(formData.get("total"));

  const [order] = await sql`
    insert into public.orders
      (organization_id, code, customer_id, customer_name, items, total, deposit,
       status, fulfillment, delivery_date, delivery_time)
    values
      (${orgId}, ${code}, ${customerId}, ${customerName},
       ${items}, ${total},
       ${numOr(formData.get("deposit"))}, ${str(formData.get("status")) || "Nuevo"},
       ${str(formData.get("fulfillment")) || "Recogida"},
       ${str(formData.get("deliveryDate")) || null}, ${str(formData.get("deliveryTime"))})
    returning id`;

  await insertOrderLine(orgId, order.id as string, items, total);

  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
  redirect("/dashboard/orders");
}

export async function cancelOrder(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id del pedido.");

  const [order] = await sql`
    select status from public.orders
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;
  if (!order) throw new Error("El pedido no existe.");
  if (order.status === "Entregado") {
    throw new Error("No se puede cancelar: el pedido ya fue entregado.");
  }

  await sql`
    update public.orders
    set status = 'Cancelado'
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;

  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${id}`);
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
}

const ORDER_PROGRESS = ["Nuevo", "En preparación", "Listo", "Entregado"] as const;

/** Mueve un pedido entre Nuevo, En preparación, Listo y Entregado (también hacia atrás, por si fue un error). */
export async function updateOrderStatus(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  const status = str(formData.get("status"));
  if (!id) throw new Error("Falta el id del pedido.");
  if (!(ORDER_PROGRESS as readonly string[]).includes(status)) {
    throw new Error("Estado de pedido no válido.");
  }

  const [order] = await sql`
    select status from public.orders
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;
  if (!order) throw new Error("El pedido no existe.");
  if (order.status === "Cancelado") {
    throw new Error("No se puede cambiar el estado de un pedido cancelado.");
  }

  await sql`
    update public.orders
    set status = ${status}
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;

  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${id}`);
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
}

export async function deleteOrder(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id del pedido.");

  const [order] = await sql`
    select status from public.orders
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;
  if (!order) throw new Error("El pedido no existe.");
  if (order.status !== "Cancelado") {
    throw new Error(
      "No se puede eliminar: el pedido debe estar cancelado primero.",
    );
  }

  await sql`
    update public.orders
    set deleted_at = now()
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;

  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
  redirect("/dashboard/orders");
}

// =================================== Cakes ==================================

export async function createProduct(formData: FormData) {
  const orgId = await requireOrg();
  await sql`
    insert into public.products
      (organization_id, name, category, sale_price, stock, active, production_time_minutes)
    values
      (${orgId}, ${str(formData.get("name"))}, ${str(formData.get("category"))},
       ${numOr(formData.get("salePrice"))}, ${numOr(formData.get("stock"))},
       ${formData.get("active") != null}, ${numOr(formData.get("productionTimeMinutes"))})`;
  revalidatePath("/dashboard/products");
  redirect("/dashboard/products");
}

export async function updateProduct(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id del cake.");

  try {
    await sql`
      update public.products
      set name = ${str(formData.get("name"))},
          category = ${str(formData.get("category"))},
          sale_price = ${numOr(formData.get("salePrice"))},
          stock = ${Math.round(numOr(formData.get("stock")))},
          active = ${formData.get("active") != null},
          production_time_minutes = ${Math.round(numOr(formData.get("productionTimeMinutes")))}
      where organization_id = ${orgId} and id = ${id}`;

    await sql`
      delete from public.product_components
      where organization_id = ${orgId} and product_id = ${id}`;

    for (const component of parseProductComponents(formData)) {
      await sql`
        insert into public.product_components
          (organization_id, product_id, inventory_item_id, quantity, kind)
        values
          (${orgId}, ${id}, ${component.inventoryItemId}, ${component.quantity}, ${component.kind})`;
    }
  } catch (error) {
    console.error("Error al actualizar el cake:", error);
    throw error;
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/dashboard/products/${id}`);
  redirect(`/dashboard/products/${id}`);
}

// ================================== Recetas =================================

export async function createRecipe(formData: FormData) {
  const orgId = await requireOrg();
  const steps = parseSteps(formData);
  const productId = str(formData.get("productId")) || null;

  const [recipe] = await sql`
    insert into public.recipes
      (organization_id, product_id, name, category, yield, prep_time, steps)
    values
      (${orgId}, ${productId}, ${str(formData.get("name"))}, ${str(formData.get("category"))},
       ${str(formData.get("yield"))}, ${str(formData.get("prepTime"))}, ${steps})
    returning id`;

  await syncRecipeSteps(orgId, recipe.id as string, steps);
  revalidatePath("/dashboard/recipes");
  redirect("/dashboard/recipes");
}

export async function updateRecipe(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id de la receta.");

  const steps = parseSteps(formData);
  const productId = str(formData.get("productId")) || null;

  await sql`
    update public.recipes
    set product_id = ${productId},
        name = ${str(formData.get("name"))},
        category = ${str(formData.get("category"))},
        yield = ${str(formData.get("yield"))},
        prep_time = ${str(formData.get("prepTime"))},
        steps = ${steps}
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;

  await syncRecipeSteps(orgId, id, steps);

  revalidatePath("/dashboard/recipes");
  revalidatePath(`/dashboard/recipes/${id}`);
  redirect(`/dashboard/recipes/${id}`);
}

// ================================ Inventario ================================

export async function createInventoryItem(formData: FormData) {
  const orgId = await requireOrg();

  try {
    await sql`
      insert into public.inventory_items
        (organization_id, name, unit, quantity, min_stock, supplier, unit_cost, kind)
      values
        (${orgId}, ${str(formData.get("name"))}, ${str(formData.get("unit")) || "ud"},
         ${numOr(formData.get("quantity"))}, ${numOr(formData.get("minStock"))},
         ${str(formData.get("supplier"))}, ${numOr(formData.get("unitCost"))},
         ${str(formData.get("kind")) === "packaging" ? "packaging" : "ingredient"})`;
  } catch (error) {
    console.error("Error al crear artículo de inventario:", error);
    throw error;
  }

  revalidatePath("/dashboard/inventory");
  redirect("/dashboard/inventory");
}

export async function updateInventoryItem(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id del artículo.");

  await sql`
    update public.inventory_items
    set name = ${str(formData.get("name"))},
        unit = ${str(formData.get("unit")) || "ud"},
        quantity = ${numOr(formData.get("quantity"))},
        min_stock = ${numOr(formData.get("minStock"))},
        supplier = ${str(formData.get("supplier"))},
        unit_cost = ${numOr(formData.get("unitCost"))},
        kind = ${str(formData.get("kind")) === "packaging" ? "packaging" : "ingredient"}
    where organization_id = ${orgId} and id = ${id}`;

  revalidatePath("/dashboard/inventory");
  redirect("/dashboard/inventory");
}

export async function deleteInventoryItem(formData: FormData) {
  const orgId = await requireOrg();
  const id = str(formData.get("id"));
  if (!id) throw new Error("Falta el id del artículo.");

  const inUse = await sql`
    select 1 from public.product_components
    where organization_id = ${orgId} and inventory_item_id = ${id}
    limit 1`;
  if (inUse.length > 0) {
    throw new Error(
      "No se puede eliminar: el artículo está usado en la ficha de un cake.",
    );
  }

  await sql`
    update public.inventory_items
    set deleted_at = now()
    where organization_id = ${orgId} and id = ${id} and deleted_at is null`;

  revalidatePath("/dashboard/inventory");
  redirect("/dashboard/inventory");
}
