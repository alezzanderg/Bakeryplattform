"use client";

import { authClient } from "@/lib/auth/client";
import type { Translate } from "@/lib/i18n/core";

/**
 * Acepta una invitación desde el navegador (vía /api/auth).
 * Evita "Invalid origin" que ocurre cuando Server Actions llaman al upstream
 * de Neon Auth sin un Origin de confianza.
 */
export async function acceptInvitationFromBrowser(
  invitationId: string,
  t: Translate,
): Promise<{ ok: true; orgId: string } | { ok: false; error: string }> {
  try {
    const result = await authClient.organization.acceptInvitation({
      invitationId,
    });

    if (result.error) {
      return {
        ok: false,
        error: result.error.message ?? t("No se pudo aceptar la invitación."),
      };
    }

    const orgId = result.data?.member.organizationId;
    if (!orgId) {
      return { ok: false, error: t("No se pudo unir al equipo.") };
    }

    const active = await authClient.organization.setActive({ organizationId: orgId });
    if (active.error) {
      return {
        ok: false,
        error: active.error.message ?? t("No se pudo activar la pastelería."),
      };
    }

    return { ok: true, orgId };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : t("No se pudo aceptar la invitación."),
    };
  }
}
