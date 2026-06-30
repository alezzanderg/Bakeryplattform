export type InventoryUnitOption = {
  value: string;
  label: string;
  abbr: string;
};

/** Unidades habituales en inventario de pastelería. El `value` es lo que se guarda en BD. */
export const INVENTORY_UNIT_OPTIONS: InventoryUnitOption[] = [
  { value: "kg", label: "Kilogramos", abbr: "kg" },
  { value: "g", label: "Gramos", abbr: "g" },
  { value: "lb", label: "Libras", abbr: "lb" },
  { value: "oz", label: "Onzas", abbr: "oz" },
  { value: "L", label: "Litros", abbr: "L" },
  { value: "ml", label: "Mililitros", abbr: "ml" },
  { value: "ud", label: "Unidades", abbr: "ud" },
  { value: "m", label: "Metros", abbr: "m" },
  { value: "saco", label: "Sacos", abbr: "saco" },
];

export function formatInventoryUnitOption(option: InventoryUnitOption): string {
  return `${option.label} (${option.abbr})`;
}

export function isKnownInventoryUnit(value: string): boolean {
  return INVENTORY_UNIT_OPTIONS.some((option) => option.value === value);
}
