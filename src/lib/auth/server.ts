import { createNeonAuth } from "@neondatabase/auth/next/server";

import type { SessionUser } from "./session";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
if (!baseUrl) {
  throw new Error(
    "Falta NEON_AUTH_BASE_URL en el entorno (.env.local en local, variables del proyecto en Vercel).",
  );
}

const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;
if (!cookieSecret || cookieSecret.length < 32) {
  throw new Error(
    "NEON_AUTH_COOKIE_SECRET falta o tiene menos de 32 caracteres. Genera uno con: openssl rand -base64 32",
  );
}

/**
 * Instancia única de Neon Auth (Better Auth) para el servidor.
 * Provee los métodos (signIn, signUp, getSession, signOut, organization…),
 * `.handler()` para la route /api/auth y `.middleware()` para el proxy.
 */
export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret: cookieSecret,
    // El callback de Google llega como navegación cross-site: con el default
    // "strict" el navegador no envía las cookies de sesión en esa navegación
    // y el login OAuth entra en bucle hacia /login.
    sameSite: "lax",
  },
});

/** Usuario autenticado (o null) en Server Components / Server Actions. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;

  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? null,
  };
}
