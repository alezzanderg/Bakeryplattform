import type { Metadata } from "next";
import Link from "next/link";

import { AuthScreen } from "@/components/auth/auth-screen";
import { SignupForm } from "@/components/auth/signup-form";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Crear cuenta") };
}

export default async function SignupPage() {
  const t = await getT();
  return (
    <AuthScreen
      title={t("Crea tu pastelería")}
      subtitle={t("Empieza a gestionar pedidos, recetas y costos")}
      footer={
        <>
          {t("¿Ya tienes cuenta?")}{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            {t("Iniciar sesión")}
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthScreen>
  );
}
