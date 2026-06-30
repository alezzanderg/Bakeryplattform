import type { Metadata } from "next";
import Link from "next/link";

import { AuthScreen } from "@/components/auth/auth-screen";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión — Dolce Oliv",
};

export default function LoginPage() {
  return (
    <AuthScreen
      title="Bienvenida de nuevo"
      subtitle="Entra para gestionar tu pastelería"
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Crear una
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthScreen>
  );
}
