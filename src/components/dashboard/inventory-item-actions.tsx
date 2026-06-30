"use client";

import Link from "next/link";
import { PencilIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";

type InventoryItemActionsProps = {
  itemId: string;
  itemName: string;
  deleteAction: (formData: FormData) => Promise<void>;
};

export function InventoryItemActions({
  itemId,
  itemName,
  deleteAction,
}: InventoryItemActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-lg text-muted-foreground hover:text-foreground"
        aria-label={`Editar ${itemName}`}
        render={<Link href={`/dashboard/inventory/${itemId}/edit`} />}
      >
        <PencilIcon />
      </Button>
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (
            !confirm(
              `¿Eliminar «${itemName}»? Esta acción no se puede deshacer.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={itemId} />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className="rounded-lg text-muted-foreground hover:text-destructive"
          aria-label={`Eliminar ${itemName}`}
        >
          <Trash2Icon />
        </Button>
      </form>
    </div>
  );
}
