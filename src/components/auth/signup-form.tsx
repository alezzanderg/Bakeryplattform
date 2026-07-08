"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptInvitationFromBrowser } from "@/lib/auth/accept-invitation-client";
import {
  listPendingOrganizationInvitations,
  lookupPendingInvitation,
  provisionBakery,
  type PendingInvitationPreview,
} from "@/lib/auth/actions";
import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
} from "@/lib/auth/organization-roles";
import { authClient } from "@/lib/auth/client";
import { GoogleIcon } from "./google-icon";

function slugify(value: string) {
  const base = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "pasteleria";
}

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [pendingInvitation, setPendingInvitation] =
    useState<PendingInvitationPreview | null>(null);
  const [checkingInvitation, setCheckingInvitation] = useState(false);

  const isInvited = Boolean(pendingInvitation);

  useEffect(() => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes("@")) {
      setPendingInvitation(null);
      return;
    }

    let cancelled = false;
    setCheckingInvitation(true);

    const timer = window.setTimeout(() => {
      lookupPendingInvitation(normalized)
        .then((invitation) => {
          if (!cancelled) setPendingInvitation(invitation);
        })
        .finally(() => {
          if (!cancelled) setCheckingInvitation(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [email]);

  async function joinViaPendingInvitations() {
    const invitationId = pendingInvitation?.id;
    if (invitationId) {
      const accepted = await acceptInvitationFromBrowser(invitationId);
      if (!accepted.ok) {
        toast.error(accepted.error);
        return null;
      }
      return {
        orgId: accepted.orgId,
        organizationName: pendingInvitation?.organizationName ?? "el equipo",
      };
    }

    const pending = await listPendingOrganizationInvitations();
    if (pending.length === 0) return null;

    const first = pending[0];
    const accepted = await acceptInvitationFromBrowser(first.id);
    if (!accepted.ok) {
      toast.error(accepted.error);
      return null;
    }

    return {
      orgId: accepted.orgId,
      organizationName: first.organizationName ?? "el equipo",
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "");
    const bakeryName = String(data.get("bakery") ?? "").trim();
    const signupEmail = String(data.get("email") ?? "");

    const { error } = await authClient.signUp.email({
      name,
      email: signupEmail,
      password: String(data.get("password") ?? ""),
    });

    if (error) {
      setLoading(false);
      toast.error(error.message ?? "No se pudo crear la cuenta.");
      return;
    }

    const joined = await joinViaPendingInvitations();
    if (joined) {
      toast.success(`¡Te has unido a ${joined.organizationName}!`);
      router.push("/dashboard");
      router.refresh();
      return;
    }

    if (!isInvited && !bakeryName) {
      setLoading(false);
      toast.error("Indica el nombre de tu pastelería.");
      return;
    }

    if (isInvited) {
      setLoading(false);
      toast.error(
        "No se pudo unir al equipo. Intenta iniciar sesión y acepta la invitación desde el panel.",
      );
      return;
    }

    const slug = `${slugify(bakeryName || name)}-${Math.random().toString(36).slice(2, 7)}`;
    const org = await authClient.organization.create({
      name: bakeryName || "Mi pastelería",
      slug,
    });

    if (org.error || !org.data?.id) {
      toast.warning("Cuenta creada. Podrás configurar tu pastelería más tarde.");
    } else {
      await authClient.organization.setActive({ organizationId: org.data.id });
      await provisionBakery(org.data.id);
      toast.success(`¡${org.data.name} está lista! 🎉`);
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function handleGoogle() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  }

  return (
    <div className="space-y-4">
      {isInvited ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          <p className="font-medium text-foreground">
            Invitación a {pendingInvitation?.organizationName}
          </p>
          <p className="mt-1 text-muted-foreground">
            Al crear tu cuenta te unirás como{" "}
            {ORGANIZATION_ROLE_LABELS[
              pendingInvitation?.role as OrganizationRole
            ] ?? "miembro"}
            . No necesitas crear una pastelería nueva.
          </p>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="w-full rounded-xl"
        onClick={handleGoogle}
      >
        <GoogleIcon className="size-4" />
        Continuar con Google
      </Button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">o con tu correo</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="María García"
            required
            className="h-10 rounded-xl"
          />
        </div>

        {!isInvited ? (
          <div className="space-y-1.5">
            <Label htmlFor="bakery">Nombre de tu pastelería</Label>
            <Input
              id="bakery"
              name="bakery"
              type="text"
              placeholder="Dolce Oliv"
              className="h-10 rounded-xl"
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="maria@dolceoliv.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 rounded-xl"
          />
          {checkingInvitation ? (
            <p className="text-xs text-muted-foreground">
              Comprobando invitaciones…
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            minLength={8}
            required
            className="h-10 rounded-xl"
          />
        </div>

        <Button type="submit" className="w-full rounded-xl" disabled={loading}>
          {loading ? <Loader2Icon className="animate-spin" /> : null}
          {isInvited ? "Crear cuenta y unirme" : "Crear cuenta"}
        </Button>
      </form>
    </div>
  );
}
