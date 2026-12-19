"use client";

import { useCallback, useEffect, useState } from "react";
import { GripVerticalIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ComponentKind, InventoryItem, ProductComponent } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

export type ComponentRow = {
  id: string;
  inventoryItemId: string;
  quantity: number;
};

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function createRow(inventoryItemId = "", quantity = 0): ComponentRow {
  return { id: crypto.randomUUID(), inventoryItemId, quantity };
}

function toRows(components: ProductComponent[]): ComponentRow[] {
  if (components.length === 0) return [];
  return components.map((component) =>
    createRow(component.inventoryItemId, component.quantity),
  );
}

type ProductComponentsEditorProps = {
  kind: ComponentKind;
  title: string;
  description: string;
  inventoryItems: InventoryItem[];
  initialComponents: ProductComponent[];
  onChange?: (rows: ComponentRow[]) => void;
  className?: string;
};

export function ProductComponentsEditor({
  kind,
  title,
  description,
  inventoryItems,
  initialComponents,
  onChange,
  className,
}: ProductComponentsEditorProps) {
  const t = useT();
  const [rows, setRows] = useState<ComponentRow[]>(() => toRows(initialComponents));
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  useEffect(() => {
    onChange?.(rows);
  }, [rows, onChange]);

  const updateRows = useCallback(
    (updater: (current: ComponentRow[]) => ComponentRow[]) => {
      setRows(updater);
    },
    [],
  );

  const updateRow = useCallback(
    (id: string, patch: Partial<ComponentRow>) => {
      updateRows((current) =>
        current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
      );
    },
    [updateRows],
  );

  const addRow = useCallback(() => {
    updateRows((current) => [...current, createRow()]);
  }, [updateRows]);

  const removeRow = useCallback(
    (id: string) => {
      updateRows((current) => current.filter((row) => row.id !== id));
    },
    [updateRows],
  );

  const moveRow = useCallback(
    (fromId: string, toId: string) => {
      if (fromId === toId) return;
      updateRows((current) => {
        const fromIndex = current.findIndex((row) => row.id === fromId);
        const toIndex = current.findIndex((row) => row.id === toId);
        if (fromIndex === -1 || toIndex === -1) return current;
        const next = [...current];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
    },
    [updateRows],
  );

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <Label>{title}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 rounded-lg"
          onClick={addRow}
        >
          <PlusIcon />
          {t("Añadir")}
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/60 px-4 py-6 text-center text-sm text-muted-foreground">
          {kind === "packaging"
            ? t("Sin líneas. Pulsa «Añadir» para incluir empaque.")
            : t("Sin líneas. Pulsa «Añadir» para incluir ingredientes.")}
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row, index) => (
            <li
              key={row.id}
              onDragOver={(event) => {
                event.preventDefault();
                if (draggedId && draggedId !== row.id) setDragOverId(row.id);
              }}
              onDragLeave={() => {
                if (dragOverId === row.id) setDragOverId(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (draggedId) moveRow(draggedId, row.id);
                setDraggedId(null);
                setDragOverId(null);
              }}
              className={cn(
                "grid gap-2 rounded-xl border border-border/60 bg-card p-2 shadow-sm sm:grid-cols-[auto_auto_1fr_7rem_auto] sm:items-center",
                draggedId === row.id && "opacity-40",
                dragOverId === row.id &&
                  draggedId !== row.id &&
                  "border-primary/40 ring-2 ring-primary/20",
              )}
            >
              <input type="hidden" name="componentKind" value={kind} />
              <button
                type="button"
                draggable
                aria-label={t("Reordenar línea {n}", { n: index + 1 })}
                className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
                onDragStart={(event) => {
                  setDraggedId(row.id);
                  event.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
              >
                <GripVerticalIcon className="size-4" />
              </button>

              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>

              <select
                name="componentInventoryItemId"
                value={row.inventoryItemId}
                onChange={(event) =>
                  updateRow(row.id, { inventoryItemId: event.target.value })
                }
                className={selectClass}
              >
                <option value="">{t("— Seleccionar —")}</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.unit})
                  </option>
                ))}
              </select>

              <Input
                name="componentQuantity"
                type="number"
                min={0}
                step="any"
                value={row.quantity || ""}
                onChange={(event) =>
                  updateRow(row.id, {
                    quantity: numOr(event.target.value),
                  })
                }
                placeholder={t("Cant.")}
                className="h-10 rounded-xl"
              />

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                aria-label={t("Eliminar línea {n}", { n: index + 1 })}
                onClick={() => removeRow(row.id)}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function numOr(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function rowsToProductComponents(
  rows: ComponentRow[],
  inventoryItems: InventoryItem[],
): ProductComponent[] {
  return rows
    .map((row) => {
      const item = inventoryItems.find((entry) => entry.id === row.inventoryItemId);
      if (!item || row.quantity <= 0) return null;
      return {
        inventoryItemId: item.id,
        name: item.name,
        unit: item.unit,
        unitCost: item.unitCost,
        quantity: row.quantity,
      };
    })
    .filter((component): component is ProductComponent => component != null);
}
