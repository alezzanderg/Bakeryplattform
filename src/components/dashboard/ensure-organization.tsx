"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import {
  activateOrganizationInSession,
  ensureOrganization,
} from "@/lib/auth/actions";

/**
 * Sincroniza la org activa en sesión o crea una pastelería si no existe.
 * No renderiza nada.
 */
export function EnsureOrganization({
  hasOrg,
  needsSessionSync,
  hasPendingInvitations,
}: {
  hasOrg: boolean;
  needsSessionSync: boolean;
  hasPendingInvitations: boolean;
}) {
  const router = useRouter();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;

    if (needsSessionSync) {
      ran.current = true;
      activateOrganizationInSession()
        .then(() => router.refresh())
        .catch(() => {});
      return;
    }

    if (hasOrg || hasPendingInvitations) return;

    ran.current = true;
    ensureOrganization()
      .then((result) => {
        if (result?.orgId) router.refresh();
      })
      .catch(() => {});
  }, [hasOrg, hasPendingInvitations, needsSessionSync, router]);

  return null;
}
