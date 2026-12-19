import type { MessageKey } from "@/lib/i18n/core";

export type OrganizationRole = "owner" | "admin" | "member";

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRole, MessageKey> = {
  owner: "Propietario",
  admin: "Administrador",
  member: "Miembro",
};

export const INVITABLE_ROLES: { value: Exclude<OrganizationRole, "owner">; label: MessageKey }[] =
  [
    { value: "member", label: "Miembro" },
    { value: "admin", label: "Administrador" },
  ];

export function canManageTeam(role: string | undefined): boolean {
  return role === "owner" || role === "admin";
}

/** Solo el propietario puede cambiar roles (Neon Auth / Better Auth). */
export function canChangeMemberRoles(role: string | undefined): boolean {
  return role === "owner";
}

/** Resuelve el rol del usuario actual desde varias fuentes de Neon Auth. */
export function resolveOrganizationRole(
  userId: string | undefined,
  sources: {
    memberRole?: string | null;
    activeMemberRole?: string | null;
    members?: Array<{ userId: string; role: string }>;
  },
): string | undefined {
  if (userId && sources.members?.length) {
    const fromMembers = sources.members.find(
      (member) => member.userId === userId,
    )?.role;
    if (fromMembers) return fromMembers;
  }
  if (sources.activeMemberRole) return sources.activeMemberRole;
  if (sources.memberRole) return sources.memberRole;
  return undefined;
}

/** Quién puede invitar: owner/admin, o el único miembro (creador de la pastelería). */
export function canInviteToTeam(
  role: string | undefined,
  options?: { isSoleMember?: boolean },
): boolean {
  return canManageTeam(role) || Boolean(options?.isSoleMember);
}

export function invitationStatusLabel(status: string): MessageKey {
  switch (status) {
    case "pending":
      return "Pendiente";
    case "accepted":
      return "Aceptada";
    case "canceled":
      return "Cancelada";
    case "rejected":
      return "Rechazada";
    default:
      return "Pendiente";
  }
}
