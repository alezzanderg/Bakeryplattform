import type { Metadata } from "next";
import Link from "next/link";

import { AuthScreen } from "@/components/auth/auth-screen";
import { LoginForm } from "@/components/auth/login-form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Iniciar sesión") };
}

export default async function LoginPage() {
  const t = await getT();
  return (
    <AuthScreen
      title={t("Bienvenida de nuevo")}
      subtitle={t("Entra para gestionar tu pastelería")}
      footer={
        <>
          {t("¿Aún no tienes cuenta?")}{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            {t("Crear una")}
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthScreen>
  );
}
