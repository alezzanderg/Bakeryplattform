import { auth } from "@/lib/auth/server";

/** Id de la org activa guardada en la sesión (sin fallback). */
export async function getSessionActiveOrganizationId(): Promise<string | null> {
  const { data } = await auth.getSession();
  const session = data?.session as { activeOrganizationId?: string } | undefined;
  return session?.activeOrganizationId ?? null;
}

/**
 * Id de la organización (pastelería) activa del usuario, o null.
 * Usa la org activa de la sesión; si no hay, cae a la primera del usuario.
 * Solo lectura: no modifica cookies (válido en Server Components).
 */
export async function getActiveOrganizationId(): Promise<string | null> {
  const sessionOrgId = await getSessionActiveOrganizationId();
  if (sessionOrgId) return sessionOrgId;

  const list = await auth.organization.list();
  return list?.data?.[0]?.id ?? null;
}

/** True si el usuario tiene org pero la sesión aún no la tiene marcada como activa. */
export async function needsOrganizationSessionSync(): Promise<boolean> {
  if (await getSessionActiveOrganizationId()) return false;
  const list = await auth.organization.list();
  return Boolean(list?.data?.[0]?.id);
}
