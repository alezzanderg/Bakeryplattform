"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";
import { GoogleIcon } from "./google-icon";
import { useT } from "@/lib/i18n/client";

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const data = new FormData(event.currentTarget);

    const { error } = await authClient.signIn.email({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });

    if (error) {
      setLoading(false);
      toast.error(error.message ?? t("No se pudo iniciar sesión."));
      return;
    }

    toast.success(t("Bienvenida de nuevo 🍰"));
    router.push("/dashboard");
    router.refresh();
  }

  async function handleGoogle() {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (error) throw error;
    } catch (error) {
      console.error("Google:", error);
      toast.error(t("No se pudo conectar con Google. Inténtalo de nuevo."));
    }
  }

  return (
    <div className="space-y-4">
      <Button
        type="button"
        variant="outline"
        className="w-full rounded-xl"
        onClick={handleGoogle}
      >
        <GoogleIcon className="size-4" />
        {t("Continuar con Google")}
      </Button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{t("o con tu correo")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("Correo")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="maria@email.com"
            required
            className="h-10 rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("Contraseña")}</Label>
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() => toast.info(t("Recuperación de contraseña próximamente."))}
            >
              {t("¿Olvidaste tu contraseña?")}
            </button>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            className="h-10 rounded-xl"
          />
        </div>

        <Button type="submit" className="w-full rounded-xl" disabled={loading}>
          {loading ? <Loader2Icon className="animate-spin" /> : null}
          {t("Iniciar sesión")}
        </Button>
      </form>
    </div>
  );
}
