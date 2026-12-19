"use client";

import { useState } from "react";

import { ShareChart } from "@/components/ui/share-chart";
import { formatMoney } from "@/lib/format";
import { useT } from "@/lib/i18n/client";

const HOURLY_RATE = 18;

/** Demostración del cálculo de costos que hace la app. */
export function PriceCalculator() {
  const t = useT();
  const [values, setValues] = useState({ ingredients: 12, packaging: 3, hours: 1.5, price: 65 });

  const money = (value: number) => formatMoney(value, "USD");

  const labor = values.hours * HOURLY_RATE;
  const cost = values.ingredients + values.packaging + labor;
  const profit = values.price - cost;
  const margin = Math.round((profit / values.price) * 100);
  const scale = Math.max(values.price, cost);

  const fields = [
    { name: "ingredients", label: t("Ingredientes"), max: 60, step: 1, shown: money(values.ingredients) },
    { name: "packaging", label: t("Empaque"), max: 20, step: 0.5, shown: money(values.packaging) },
    { name: "hours", label: t("Horas de trabajo, a {rate} la hora", { rate: money(HOURLY_RATE) }), max: 8, step: 0.25, shown: `${values.hours} h` },
    { name: "price", label: t("Precio de venta"), min: 10, max: 250, step: 1, shown: money(values.price) },
  ] as const;

  const parts = [
    { label: t("Ingredientes"), value: values.ingredients, color: "#4a102c" },
    { label: t("Empaque"), value: values.packaging, color: "#c45a8a" },
    { label: t("Mano de obra"), value: labor, color: "#f4a3c0" },
    { label: t("Tu ganancia"), value: Math.max(profit, 0), color: "#db2777" },
  ];

  return (
    <div className="grid gap-10 bg-brand-blush text-brand-ink p-6 sm:p-10 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-6">
        {fields.map((field) => (
          <label key={field.name} className="block">
            <span className="flex justify-between gap-4 text-sm">
              <span className="font-medium">{field.label}</span>
              <span className="font-semibold tabular-nums">{field.shown}</span>
            </span>
            <input
              type="range"
              min={"min" in field ? field.min : 0}
              max={field.max}
              step={field.step}
              value={values[field.name]}
              onChange={(event) =>
                setValues((current) => ({ ...current, [field.name]: Number(event.target.value) }))
              }
              className="mt-2 h-6 w-full cursor-pointer accent-brand"
            />
          </label>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-8">
        <div aria-live="polite">
          <p className="text-sm font-medium">
            {profit >= 0 ? t("Ganas en cada cake") : t("Pierdes en cada cake")}
          </p>
          <p
            className={`mt-1 font-heading text-6xl tabular-nums sm:text-7xl ${profit >= 0 ? "" : "text-brand"}`}
          >
            {money(Math.abs(profit))}
          </p>
          <p className="mt-2 text-brand-ink/75">
            {profit >= 0
              ? t("{margin} % del precio, con tu trabajo ya pagado.", { margin })
              : t("Sube el precio a más de {cost} para no perder.", { cost: money(cost) })}
          </p>
        </div>
        <ShareChart
          segments={parts}
          variant="bar"
          total={scale}
          formatValue={money}
        />
      </div>
    </div>
  );
}
