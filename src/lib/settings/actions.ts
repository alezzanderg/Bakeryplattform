"use server";

import { revalidatePath } from "next/cache";

import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { auth, getCurrentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import type { MessageKey } from "@/lib/i18n/core";
import { getT } from "@/lib/i18n/server";

export type SettingsFormState = { error?: string; ok?: number };

const text = (data: FormData, name: string, max: number) =>
  String(data.get(name) ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

async function fail(key: MessageKey): Promise<SettingsFormState> {
  return { error: (await getT())(key) };
}

/**
 * La sesión guarda una copia del usuario durante unos minutos. Se pide la
 * sesión sin esa copia para que el panel muestre enseguida el nombre nuevo.
 */
async function refreshSession() {
  await auth.getSession({ query: { disableCookieCache: "true" } });
  revalidatePath("/dashboard", "layout");
}

export async function saveAccount(
  _state: SettingsFormState,
  data: FormData,
): Promise<SettingsFormState> {
  if (!(await getCurrentUser())) return fail("Tu sesión terminó. Vuelve a iniciar sesión.");

  const name = [text(data, "firstName", 60), text(data, "lastName", 80)]
    .filter(Boolean)
    .join(" ");
  if (!name) return fail("Escribe tu nombre.");

  const { error } = await auth.updateUser({ name });
  if (error) {
    console.error("No se pudo guardar el perfil:", error);
    return fail("No se pudieron guardar los cambios. Inténtalo de nuevo.");
  }
  await refreshSession();
  return { ok: Date.now() };
}

export async function changePassword(
  _state: SettingsFormState,
  data: FormData,
): Promise<SettingsFormState> {
  if (!(await getCurrentUser())) return fail("Tu sesión terminó. Vuelve a iniciar sesión.");

  const currentPassword = String(data.get("currentPassword") ?? "");
  const newPassword = String(data.get("newPassword") ?? "");
  if (!currentPassword) return fail("Escribe tu contraseña actual.");
  if (newPassword.length < 8) return fail("La nueva contraseña debe tener al menos 8 caracteres.");
  if (newPassword !== String(data.get("confirmPassword") ?? "")) {
    return fail("Las contraseñas nuevas no coinciden.");
  }

  const { error } = await auth.changePassword({
    currentPassword,
    newPassword,
    revokeOtherSessions: true,
  });
  if (error) {
    if (error.code === "INVALID_PASSWORD") return fail("La contraseña actual no es correcta.");
    if (error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND") {
      return fail("Tu cuenta entra con Google y no tiene contraseña.");
    }
    if (error.code === "PASSWORD_TOO_SHORT" || error.code === "PASSWORD_TOO_LONG") {
      return fail("La nueva contraseña debe tener al menos 8 caracteres.");
    }
    console.error("No se pudo cambiar la contraseña:", error);
    return fail("No se pudo cambiar la contraseña. Inténtalo de nuevo.");
  }
  await refreshSession();
  return { ok: Date.now() };
}

/** Rol de la persona en la pastelería activa, o null si no es miembro. */
export async function getMyRole(orgId: string, userId: string): Promise<string | null> {
  const [row] = await sql`
    select role from neon_auth.member
    where "organizationId" = ${orgId} and "userId" = ${userId}
    limit 1`;
  return (row?.role as string) ?? null;
}

export async function saveBusiness(
  _state: SettingsFormState,
  data: FormData,
): Promise<SettingsFormState> {
  const user = await getCurrentUser();
  const orgId = user ? await getActiveOrganizationId() : null;
  if (!user || !orgId) return fail("Tu sesión terminó. Vuelve a iniciar sesión.");

  const role = await getMyRole(orgId, user.id);
  if (role !== "owner" && role !== "admin") {
    return fail("Solo la propietaria o una administradora puede cambiar los datos de la pastelería.");
  }

  const name = text(data, "name", 80);
  const email = text(data, "email", 120);
  const phone = text(data, "phone", 40);
  const address = text(data, "address", 200);
  const openTime = text(data, "openTime", 5);
  const closeTime = text(data, "closeTime", 5);
  if (!name) return fail("Escribe el nombre de la pastelería.");
  if (email && !EMAIL.test(email)) return fail("El email de contacto no es válido.");
  if (!TIME.test(openTime) || !TIME.test(closeTime)) return fail("Revisa el horario.");

  const { error } = await auth.organization.update({ organizationId: orgId, data: { name } });
  if (error) {
    console.error("No se pudo renombrar la pastelería:", error);
    return fail("No se pudieron guardar los cambios. Inténtalo de nuevo.");
  }

  await sql`
    insert into public.bakery_settings
      (organization_id, business_email, business_phone, business_address, open_time, close_time)
    values (${orgId}, ${email}, ${phone}, ${address}, ${openTime}, ${closeTime})
    on conflict (organization_id) do update set
      business_email = excluded.business_email,
      business_phone = excluded.business_phone,
      business_address = excluded.business_address,
      open_time = excluded.open_time,
      close_time = excluded.close_time,
      updated_at = now()`;

  revalidatePath("/dashboard", "layout");
  return { ok: Date.now() };
}
