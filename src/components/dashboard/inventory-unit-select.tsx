import { Label } from "@/components/ui/label";
import {
  formatInventoryUnitOption,
  INVENTORY_UNIT_OPTIONS,
  isKnownInventoryUnit,
} from "@/lib/dashboard/inventory-units";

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
  label = "Unidad",
}: InventoryUnitSelectProps) {
  const showCustom = defaultValue && !isKnownInventoryUnit(defaultValue);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} name={name} className={selectClass} defaultValue={defaultValue}>
        {showCustom ? (
          <option value={defaultValue}>{defaultValue} (personalizada)</option>
        ) : null}
        {INVENTORY_UNIT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {formatInventoryUnitOption(option)}
          </option>
        ))}
      </select>
    </div>
  );
}
