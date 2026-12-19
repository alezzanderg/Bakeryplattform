"use client";

import Link from "next/link";
import { PencilIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";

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
  const t = useT();

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-lg text-muted-foreground hover:text-foreground"
        aria-label={t("Editar {name}", { name: itemName })}
        render={<Link href={`/dashboard/inventory/${itemId}/edit`} />}
      >
        <PencilIcon />
      </Button>
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (
            !confirm(
              t("¿Eliminar «{name}»? Esta acción no se puede deshacer.", { name: itemName }),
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
          aria-label={t("Eliminar {name}", { name: itemName })}
        >
          <Trash2Icon />
        </Button>
      </form>
    </div>
  );
}
