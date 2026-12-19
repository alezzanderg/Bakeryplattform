"use client";

import { CopyIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/client";

export function CopyLink({ url }: { url: string }) {
  const t = useT();

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("Enlace copiado"));
    } catch {
      toast.error(t("No se pudo copiar. Selecciona el enlace y cópialo a mano."));
    }
  }

  return (
    <div className="flex max-w-xl gap-2">
      <Input
        readOnly
        value={url}
        aria-label={t("Tu enlace")}
        onFocus={(event) => event.target.select()}
        className="h-10 rounded-xl"
      />
      <Button type="button" size="lg" className="h-10" onClick={copy}>
        <CopyIcon />
        {t("Copiar enlace")}
      </Button>
    </div>
  );
}
