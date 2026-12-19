import type { Order } from "./types";

export type WeeklyRevenue = {
  /** Lunes de la semana, YYYY-MM-DD. */
  weekStart: string;
  revenue: number;
  orders: number;
};

const DAY = 86_400_000;
const toDay = (date: Date) => date.toISOString().slice(0, 10);

function mondayOf(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  const offset = (date.getUTCDay() + 6) % 7; // lunes = 0
  return toDay(new Date(date.getTime() - offset * DAY));
}

/**
 * Ingresos de las últimas `weeks` semanas, de la más antigua a la actual.
 * Cada pedido cuenta en la semana de su entrega, o en la de su creación si no
 * tiene fecha de entrega. Los pedidos de semanas futuras no se cuentan.
 */
export function weeklyRevenue(orders: Order[], today: Date, weeks = 8): WeeklyRevenue[] {
  const current = mondayOf(toDay(today));
  const start = new Date(`${current}T00:00:00Z`).getTime() - (weeks - 1) * 7 * DAY;
  const result = Array.from({ length: weeks }, (_, i) => ({
    weekStart: toDay(new Date(start + i * 7 * DAY)),
    revenue: 0,
    orders: 0,
  }));
  const index = new Map(result.map((week, i) => [week.weekStart, i]));

  for (const order of orders) {
    const day = order.deliveryDate || order.date.slice(0, 10);
    if (!day) continue;
    const i = index.get(mondayOf(day));
    if (i === undefined) continue;
    result[i].revenue += order.total;
    result[i].orders += 1;
  }
  return result;
}
