"use client";

import { Label } from "@/components/ui/label";
import {
  INVENTORY_UNIT_OPTIONS,
  isKnownInventoryUnit,
} from "@/lib/dashboard/inventory-units";
import { useT } from "@/lib/i18n/client";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type InventoryUnitSelectProps = {
  id?: string;
  name?: string;
  defaultValue?: string;
  label?: string;
};

export function InventoryUnitSelect({
  id = "unit",
  name = "unit",
  defaultValue = "ud",
  label,
}: InventoryUnitSelectProps) {
  const t = useT();
  const showCustom = defaultValue && !isKnownInventoryUnit(defaultValue);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label ?? t("Unidad")}</Label>
      <select id={id} name={name} className={selectClass} defaultValue={defaultValue}>
        {showCustom ? (
          <option value={defaultValue}>{defaultValue}{" "}{t("(personalizada)")}</option>
        ) : null}
        {INVENTORY_UNIT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.label)} ({option.abbr})
          </option>
        ))}
      </select>
    </div>
  );
}
