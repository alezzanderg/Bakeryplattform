import type { Metadata } from "next";
import Link from "next/link";

import { AuthScreen } from "@/components/auth/auth-screen";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Crear cuenta — Dolce Oliv",
};

export default function SignupPage() {
  return (
    <AuthScreen
      title="Crea tu pastelería"
      subtitle="Empieza a gestionar pedidos, recetas y costos"
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Iniciar sesión
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthScreen>
  );
}
