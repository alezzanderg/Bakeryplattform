import { expect, test } from "vitest";

import type { Order } from "@/lib/dashboard/types";
import { weeklyRevenue } from "@/lib/dashboard/weekly-revenue";

const order = (total: number, deliveryDate: string, date = "2026-01-01T10:00:00Z") =>
  ({ total, deliveryDate, date }) as Order;

// Jueves 17 de diciembre de 2026: la semana actual empieza el lunes 14.
const today = new Date("2026-12-17T15:00:00Z");

test("agrupa los pedidos por semana de entrega, de lunes a domingo", () => {
  const weeks = weeklyRevenue(
    [
      order(65, "2026-12-14"), // lunes de esta semana
      order(40, "2026-12-20"), // domingo de esta semana
      order(30, "2026-12-13"), // domingo de la semana pasada
      order(99, "2026-12-21"), // semana que viene: no cuenta
      order(10, "2026-10-01"), // más de 8 semanas atrás: no cuenta
      order(25, "", "2026-12-08T09:00:00Z"), // sin entrega: cuenta su creación
    ],
    today,
  );
  expect(weeks).toHaveLength(8);
  expect(weeks[0].weekStart).toBe("2026-10-26");
  expect(weeks.at(-1)).toEqual({ weekStart: "2026-12-14", revenue: 105, orders: 2 });
  expect(weeks.at(-2)).toEqual({ weekStart: "2026-12-07", revenue: 55, orders: 2 });
  expect(weeks.reduce((sum, week) => sum + week.revenue, 0)).toBe(160);
});

test("sin pedidos devuelve semanas en cero", () => {
  expect(weeklyRevenue([], today, 4).map((week) => week.revenue)).toEqual([0, 0, 0, 0]);
});
