"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { sql } from "@/lib/db";
import { auth } from "./server";

export async function signOut() {
  await auth.signOut();
  redirect("/login");
}

/** Marca la primera org del usuario como activa en la sesión (Server Action). */
export async function activateOrganizationInSession(): Promise<string | null> {
  const { data } = await auth.getSession();
  const session = data?.session as { activeOrganizationId?: string } | undefined;
  if (session?.activeOrganizationId) return session.activeOrganizationId;

  const list = await auth.organization.list();
  const firstId = list?.data?.[0]?.id ?? null;
  if (!firstId) return null;

  await auth.organization.setActive({ organizationId: firstId });
  return firstId;
}

export type PendingInvitationPreview = {
  id: string;
  organizationName: string;
  role: string;
};

// Límite por IP para lookupPendingInvitation: es un endpoint sin sesión que
// revela a qué pastelería está invitado un correo, así que hay que frenar la
// enumeración masiva. Estado en memoria: por instancia, suficiente como freno.
const invitationLookupHits = new Map<string, { count: number; resetAt: number }>();
const LOOKUP_WINDOW_MS = 60_000;
const LOOKUP_MAX_PER_WINDOW = 10;

async function allowInvitationLookup(): Promise<boolean> {
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const now = Date.now();
  if (invitationLookupHits.size > 1_000) {
    for (const [key, entry] of invitationLookupHits) {
      if (entry.resetAt < now) invitationLookupHits.delete(key);
    }
  }

  const entry = invitationLookupHits.get(ip);
  if (!entry || entry.resetAt < now) {
    invitationLookupHits.set(ip, { count: 1, resetAt: now + LOOKUP_WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= LOOKUP_MAX_PER_WINDOW;
}

/** Comprueba si un correo tiene invitación pendiente (antes del registro). */
export async function lookupPendingInvitation(
  email: string,
): Promise<PendingInvitationPreview | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  if (!(await allowInvitationLookup())) return null;

  try {
    const rows = await sql`
      select i.id, o.name as organization_name, i.role
      from neon_auth.invitation i
      inner join neon_auth.organization o on o.id = i."organizationId"
      where lower(i.email) = ${normalized}
        and i.status = 'pending'
        and i."expiresAt" > now()
      order by i."createdAt" desc
      limit 1
    `;
    const row = rows[0] as
      | { id: string; organization_name: string; role: string | null }
      | undefined;
    if (!row) return null;

    return {
      id: String(row.id),
      organizationName: String(row.organization_name),
      role: String(row.role ?? "member"),
    };
  } catch (error) {
    console.error("No se pudo comprobar la invitación:", error);
    return null;
  }
}

export type PendingOrganizationInvitation = {
  id: string;
  organizationId: string;
  organizationName?: string;
  email: string;
  role: string;
};

/** Invitaciones de equipo pendientes para el usuario autenticado. */
export async function listPendingOrganizationInvitations(): Promise<
  PendingOrganizationInvitation[]
> {
  const { data } = await auth.getSession();
  if (!data?.user) return [];

  const invitations = await auth.organization.listUserInvitations();
  return (invitations?.data ?? [])
    .filter((invitation) => invitation.status === "pending")
    .map((invitation) => ({
      id: invitation.id,
      organizationId: invitation.organizationId,
      organizationName: invitation.organizationName,
      email: invitation.email,
      role: invitation.role,
    }));
}

/** True si el usuario autenticado tiene invitaciones de equipo pendientes. */
export async function userHasPendingInvitations(): Promise<boolean> {
  const pending = await listPendingOrganizationInvitations();
  if (pending.length > 0) return true;

  const { data } = await auth.getSession();
  const email = data?.user?.email;
  if (!email) return false;

  const preview = await lookupPendingInvitation(email);
  return Boolean(preview);
}

/**
 * Garantiza que el usuario autenticado tenga una pastelería (organización)
 * activa. Si ya tiene una, la deja activa; si no, la crea, la activa y la
 * aprovisiona (ajustes por defecto). Cubre registros por Google, donde el
 * formulario de signup no llega a crear la organización.
 */
export async function ensureOrganization(): Promise<{
  orgId: string | null;
  created: boolean;
}> {
  const list = await auth.organization.list();
  const existing = list?.data?.[0];
  if (existing?.id) {
    await auth.organization.setActive({ organizationId: existing.id });
    return { orgId: existing.id, created: false };
  }

  // Invitado pendiente: no crear pastelería propia; el banner lo gestiona en el cliente.
  if (await userHasPendingInvitations()) {
    return { orgId: null, created: false };
  }

  const { data } = await auth.getSession();
  const firstName = data?.user?.name?.split(" ")[0];
  const name = firstName ? `Pastelería de ${firstName}` : "Mi pastelería";
  const slug = `pasteleria-${Date.now().toString(36)}`;

  const created = await auth.organization.create({ name, slug });
  const orgId = created?.data?.id ?? null;
  if (!orgId) return { orgId: null, created: false };

  await auth.organization.setActive({ organizationId: orgId });
  await provisionBakery(orgId);
  return { orgId, created: true };
}

/**
 * Aprovisiona una pastelería recién creada con ajustes de negocio por defecto.
 * Best-effort: no bloquea el acceso si algo falla.
 * Es una Server Action pública: exige sesión y que el usuario sea miembro
 * de la organización antes de tocar la base de datos.
 */
export async function provisionBakery(organizationId: string) {
  const { data } = await auth.getSession();
  if (!data?.user) return;

  const list = await auth.organization.list();
  const isMember = list?.data?.some((org) => org.id === organizationId);
  if (!isMember) return;

  try {
    await sql`
      insert into public.bakery_settings (organization_id)
      values (${organizationId})
      on conflict (organization_id) do nothing
    `;
  } catch (error) {
    console.error("No se pudo aprovisionar la pastelería:", error);
  }
}
