"use client";

import { useEffect, useState } from "react";
import { Loader2Icon, UserPlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
} from "@/lib/auth/organization-roles";
import { authClient } from "@/lib/auth/client";

type PendingInvitation = {
  id: string;
  organizationId: string;
  organizationName?: string;
  email: string;
  role: string;
};

export function PendingInvitationsBanner() {
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    authClient.organization
      .listUserInvitations()
      .then((result) => {
        if (cancelled) return;
        const rows = (result.data ?? []).filter(
          (invitation) => invitation.status === "pending",
        );
        setInvitations(
          rows.map((invitation) => ({
            id: invitation.id,
            organizationId: invitation.organizationId,
            organizationName: invitation.organizationName,
            email: invitation.email,
            role: invitation.role,
          })),
        );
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
    const result = await authClient.organization.acceptInvitation({
      invitationId,
    });
    setAcceptingId(null);

    if (result.error) {
      toast.error(result.error.message ?? "No se pudo aceptar la invitación.");
      return;
    }

    const orgId = result.data?.member.organizationId;
    if (orgId) {
      await authClient.organization.setActive({ organizationId: orgId });
    }

    toast.success("Te has unido al equipo.");
    setInvitations((current) =>
      current.filter((invitation) => invitation.id !== invitationId),
    );
    window.location.reload();
  }

  return (
    <div className="mb-5 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">Invitaciones pendientes</p>
          <p className="text-sm text-muted-foreground">
            Tienes acceso pendiente a una pastelería. Acéptala para colaborar con
            el equipo.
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
                {invitation.organizationName ?? "Pastelería"}
              </p>
              <p className="text-xs text-muted-foreground">
                Rol:{" "}
                {ORGANIZATION_ROLE_LABELS[invitation.role as OrganizationRole] ??
                  invitation.role}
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
              Unirme al equipo
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
