import "server-only";

import { cache } from "react";

import { auth } from "./server";

/**
 * True si el usuario es la chef (o su equipo): puede publicar recetas y moderar.
 * Los correos autorizados están en CHEF_EMAILS, separados por comas. Se exige
 * el correo verificado para que nadie se registre con uno ajeno.
 */
export const isChef = cache(async (): Promise<boolean> => {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user?.email || !user.emailVerified) return false;

  const allowed = (process.env.CHEF_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(user.email.toLowerCase());
});
