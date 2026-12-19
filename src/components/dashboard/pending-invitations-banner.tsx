"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, UserPlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { acceptInvitationFromBrowser } from "@/lib/auth/accept-invitation-client";
import {
  listPendingOrganizationInvitations,
  type PendingOrganizationInvitation,
} from "@/lib/auth/actions";
import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
} from "@/lib/auth/organization-roles";
import { useT } from "@/lib/i18n/client";

export function PendingInvitationsBanner() {
  const t = useT();
  const router = useRouter();
  const [invitations, setInvitations] = useState<PendingOrganizationInvitation[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    listPendingOrganizationInvitations()
      .then((rows) => {
        if (!cancelled) setInvitations(rows);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || invitations.length === 0) {
    return null;
  }

  async function handleAccept(invitationId: string) {
    setAcceptingId(invitationId);

    try {
      const result = await acceptInvitationFromBrowser(invitationId, t);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(t("Te has unido al equipo."));
      setInvitations((current) =>
        current.filter((invitation) => invitation.id !== invitationId),
      );
      router.refresh();
    } catch {
      toast.error(t("No se pudo aceptar la invitación."));
    } finally {
      setAcceptingId(null);
    }
  }

  return (
    <div className="mb-5 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">{t("Invitaciones pendientes")}</p>
          <p className="text-sm text-muted-foreground">
            {t("Tienes acceso pendiente a una pastelería. Acéptala para colaborar con el equipo.")}
          </p>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {invitations.map((invitation) => (
          <li
            key={invitation.id}
            className="flex flex-col gap-2 rounded-xl border border-border/60 bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium">
                {invitation.organizationName ?? t("Pastelería")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("Rol:")}{" "}
                {t(ORGANIZATION_ROLE_LABELS[invitation.role as OrganizationRole] ?? "Miembro")}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              className="rounded-lg"
              disabled={acceptingId === invitation.id}
              onClick={() => handleAccept(invitation.id)}
            >
              {acceptingId === invitation.id ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <UserPlusIcon />
              )}
              {t("Unirme al equipo")}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
