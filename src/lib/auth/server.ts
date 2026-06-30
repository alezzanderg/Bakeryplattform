import { createNeonAuth } from "@neondatabase/auth/next/server";

import type { SessionUser } from "./session";

/**
 * Instancia única de Neon Auth (Better Auth) para el servidor.
 * Provee los métodos (signIn, signUp, getSession, signOut, organization…),
 * `.handler()` para la route /api/auth y `.middleware()` para el proxy.
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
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
