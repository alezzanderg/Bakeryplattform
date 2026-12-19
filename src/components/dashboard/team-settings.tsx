"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2Icon, MailIcon, UserPlusIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import {
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { useCurrentUser } from "@/components/dashboard/current-user-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  canInviteToTeam,
  canChangeMemberRoles,
  canManageTeam,
  invitationStatusLabel,
  INVITABLE_ROLES,
  ORGANIZATION_ROLE_LABELS,
  resolveOrganizationRole,
  type OrganizationRole,
} from "@/lib/auth/organization-roles";
import { authClient } from "@/lib/auth/client";
import { getInitials } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { useT } from "@/lib/i18n/client";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function TeamSettings() {
  const t = useT();
  const user = useCurrentUser();
  const activeOrg = authClient.useActiveOrganization();
  const activeMember = authClient.useActiveMember();
  const inviteEmailRef = useRef<HTMLInputElement>(null);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] =
    useState<Exclude<OrganizationRole, "owner">>("member");
  const [inviting, setInviting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activatingOrg, setActivatingOrg] = useState(false);
  const triedActivateOrg = useRef(false);

  const org = activeOrg.data;
  const members = org?.members ?? [];
  const invitations =
    org?.invitations?.filter((invitation) => invitation.status === "pending") ??
    [];

  const isSoleMember =
    members.length === 1 && members[0]?.userId === user?.id;
  const role = resolveOrganizationRole(user?.id, {
    activeMemberRole: activeMember.data?.role,
    members,
  });
  const canManage = canManageTeam(role);
  const canChangeRoles = canChangeMemberRoles(role);
  const canInvite = canInviteToTeam(role, { isSoleMember });

  useEffect(() => {
    if (org?.id || activeOrg.isPending || triedActivateOrg.current) return;

    let cancelled = false;
    triedActivateOrg.current = true;
    setActivatingOrg(true);

    authClient.organization
      .list()
      .then(async (result) => {
        if (cancelled) return;
        const first = result.data?.[0];
        if (!first?.id) return;

        await authClient.organization.setActive({ organizationId: first.id });
        await Promise.all([activeOrg.refetch(), activeMember.refetch()]);
      })
      .finally(() => {
        if (!cancelled) setActivatingOrg(false);
      });

    return () => {
      cancelled = true;
    };
  }, [org?.id, activeOrg.isPending, activeOrg, activeMember]);

  async function refreshTeam() {
    await Promise.all([activeOrg.refetch(), activeMember.refetch()]);
  }

  async function handleInvite(event: React.FormEvent) {
    event.preventDefault();
    if (!org?.id) return;

    setInviting(true);
    const result = await authClient.organization.inviteMember({
      email: inviteEmail.trim(),
      role: inviteRole,
      organizationId: org.id,
    });
    setInviting(false);

    if (result.error) {
      toast.error(result.error.message ?? t("No se pudo enviar la invitación."));
      return;
    }

    toast.success(t("Invitación enviada."));
    setInviteEmail("");
    await refreshTeam();
  }

  async function handleRemoveMember(memberId: string, memberName: string) {
    if (!org?.id) return;
    if (
      !confirm(
        t("¿Quitar a {name} del equipo? Perderá el acceso a esta pastelería.", { name: memberName }),
      )
    ) {
      return;
    }

    setBusyId(memberId);
    try {
      const result = await authClient.organization.removeMember({
        memberIdOrEmail: memberId,
        organizationId: org.id,
      });

      if (result.error) {
        toast.error(result.error.message ?? t("No se pudo quitar al miembro."));
        return;
      }

      toast.success(t("Miembro eliminado del equipo."));
      await refreshTeam();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("No se pudo quitar al miembro.");
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancelInvitation(invitationId: string) {
    setBusyId(invitationId);
    const result = await authClient.organization.cancelInvitation({
      invitationId,
    });
    setBusyId(null);

    if (result.error) {
      toast.error(result.error.message ?? t("No se pudo cancelar la invitación."));
      return;
    }

    toast.success(t("Invitación cancelada."));
    await refreshTeam();
  }

  async function handleRoleChange(
    memberId: string,
    nextRole: Exclude<OrganizationRole, "owner">,
    currentRole: string,
  ) {
    if (!org?.id) return;
    if (!canChangeRoles) {
      toast.error(t("Solo el propietario puede cambiar roles."));
      return;
    }
    if (nextRole === currentRole) return;

    setBusyId(memberId);
    try {
      const result = await authClient.organization.updateMemberRole({
        memberId,
        role: nextRole,
        organizationId: org.id,
      });

      if (result.error) {
        toast.error(result.error.message ?? t("No se pudo actualizar el rol."));
        return;
      }

      toast.success(t("Rol actualizado."));
      await refreshTeam();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t("No se pudo actualizar el rol.");
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  function focusInviteForm() {
    inviteEmailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    inviteEmailRef.current?.focus();
  }

  if (activeOrg.isPending || activeMember.isPending || activatingOrg) {
    return (
      <DashboardPanel>
        <DashboardPanelContent className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2Icon className="size-5 animate-spin" />
        </DashboardPanelContent>
      </DashboardPanel>
    );
  }

  if (!org) {
    return (
      <DashboardPanel>
        <DashboardPanelContent className="space-y-4 py-8 text-center text-sm text-muted-foreground">
          <p>{t("No hay una pastelería activa.")}</p>
          <Button
            type="button"
            className="rounded-xl"
            onClick={() => {
              void (async () => {
                setActivatingOrg(true);
                const result = await authClient.organization.list();
                const first = result.data?.[0];
                if (first?.id) {
                  await authClient.organization.setActive({
                    organizationId: first.id,
                  });
                  await refreshTeam();
                }
                setActivatingOrg(false);
              })();
            }}
          >
            {t("Activar mi pastelería")}
          </Button>
        </DashboardPanelContent>
      </DashboardPanel>
    );
  }

  const invitePanel = canInvite ? (
    <DashboardPanel>
      <DashboardPanelHeader
        title={t("Invitar al equipo")}
        description={t("Añade otra persona para que gestione inventario, pedidos y fichas contigo.")}
        action={
          <Button
            type="button"
            className="rounded-xl"
            onClick={focusInviteForm}
          >
            <UserPlusIcon />
            {t("Invitar persona")}
          </Button>
        }
      />
      <DashboardPanelContent>
        <form
          onSubmit={handleInvite}
          className="grid gap-4 sm:grid-cols-[1fr_auto_auto]"
        >
          <div className="space-y-2 sm:col-span-1">
            <Label htmlFor="invite-email">{t("Correo")}</Label>
            <Input
              ref={inviteEmailRef}
              id="invite-email"
              type="email"
              required
              placeholder={t("colega@email.com")}
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-role">{t("Rol")}</Label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(event) =>
                setInviteRole(
                  event.target.value as Exclude<OrganizationRole, "owner">,
                )
              }
              className={selectClass}
            >
              {INVITABLE_ROLES.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button
              type="submit"
              className="w-full rounded-xl sm:w-auto"
              disabled={inviting}
            >
              {inviting ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <UserPlusIcon />
              )}
              {t("Enviar invitación")}
            </Button>
          </div>
        </form>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
          <MailIcon className="mt-0.5 size-3.5 shrink-0" />
          {t("Si ya tiene cuenta en {app}, verá la invitación al iniciar sesión. Si no, puede registrarse con ese mismo correo y unirse al equipo.", { app: siteConfig.name })}
        </p>
      </DashboardPanelContent>
    </DashboardPanel>
  ) : (
    <DashboardPanel>
      <DashboardPanelContent className="py-6 text-sm text-muted-foreground">
        {t("Solo los propietarios y administradores pueden invitar o quitar miembros del equipo.")}
      </DashboardPanelContent>
    </DashboardPanel>
  );

  return (
    <div className="space-y-5">
      {invitePanel}

      <DashboardPanel>
        <DashboardPanelHeader
          title={t("Equipo")}
          description={t("Personas con acceso a {name}. Todos comparten inventario, pedidos y fichas.", { name: org.name })}
          action={
            canInvite ? (
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={focusInviteForm}
              >
                <UserPlusIcon />
                {t("Invitar")}
              </Button>
            ) : null
          }
        />
        <DashboardPanelContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">{t("Persona")}</th>
                <th className="px-5 py-3 font-medium">{t("Rol")}</th>
                <th className="px-5 py-3 text-right font-medium">{t("Acciones")}</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const isSelf = member.userId === user?.id;
                const isOwner = member.role === "owner";
                const name = member.user.name || member.user.email;

                return (
                  <tr
                    key={member.id}
                    className="border-b border-border/40 last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {member.user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={member.user.image}
                              referrerPolicy="no-referrer"
                              alt={name}
                              className="size-full rounded-full object-cover"
                            />
                          ) : (
                            getInitials(name)
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {name}
                            {isSelf ? (
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                                {t("(tú)")}
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {member.user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {canChangeRoles && !isOwner ? (
                        <select
                          value={member.role}
                          disabled={busyId === member.id}
                          onChange={(event) =>
                            handleRoleChange(
                              member.id,
                              event.target.value as Exclude<
                                OrganizationRole,
                                "owner"
                              >,
                              member.role,
                            )
                          }
                          className={cn(selectClass, "max-w-44")}
                        >
                          {INVITABLE_ROLES.map((option) => (
                            <option key={option.value} value={option.value}>
                              {t(option.label)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                          {t(ORGANIZATION_ROLE_LABELS[member.role as OrganizationRole] ?? "Miembro")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {canManage && !isOwner && !isSelf ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="rounded-lg text-muted-foreground hover:text-destructive"
                          disabled={busyId === member.id}
                          onClick={() => handleRemoveMember(member.id, name)}
                        >
                          {busyId === member.id ? (
                            <Loader2Icon className="animate-spin" />
                          ) : (
                            t("Quitar")
                          )}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DashboardPanelContent>
      </DashboardPanel>

      {invitations.length > 0 ? (
        <DashboardPanel>
          <DashboardPanelHeader
            title={t("Invitaciones pendientes")}
            description={t("Aún no han aceptado el acceso a la pastelería.")}
          />
          <DashboardPanelContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-muted-foreground">
                  <th className="px-5 py-3 font-medium">{t("Correo")}</th>
                  <th className="px-5 py-3 font-medium">{t("Rol")}</th>
                  <th className="px-5 py-3 font-medium">{t("Estado")}</th>
                  <th className="px-5 py-3 text-right font-medium">{t("Acciones")}</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((invitation) => (
                  <tr
                    key={invitation.id}
                    className="border-b border-border/40 last:border-0"
                  >
                    <td className="px-5 py-4 font-medium">{invitation.email}</td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {t(ORGANIZATION_ROLE_LABELS[invitation.role as OrganizationRole] ?? "Miembro")}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-chart-2/15 px-2.5 py-1 text-xs font-medium text-chart-2">
                        {t(invitationStatusLabel(invitation.status))}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {canInvite ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-lg text-muted-foreground hover:text-destructive"
                          disabled={busyId === invitation.id}
                          aria-label={t("Cancelar invitación a {email}", { email: invitation.email })}
                          onClick={() => handleCancelInvitation(invitation.id)}
                        >
                          {busyId === invitation.id ? (
                            <Loader2Icon className="animate-spin" />
                          ) : (
                            <XIcon />
                          )}
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DashboardPanelContent>
        </DashboardPanel>
      ) : null}
    </div>
  );
}
