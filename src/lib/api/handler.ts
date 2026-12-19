import { NextResponse } from "next/server";

import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getCurrentUser } from "@/lib/auth/server";
import { orgHasAccess } from "@/lib/billing/access";

export type ApiOrgContext = {
  orgId: string;
  userId: string;
};

export function apiOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function apiError(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireApiOrg(): Promise<
  { ok: true; ctx: ApiOrgContext } | { ok: false; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, response: apiError("No autenticado", 401) };
  }

  const orgId = await getActiveOrganizationId();
  if (!orgId) {
    return { ok: false, response: apiError("Sin organización activa", 403) };
  }

  return { ok: true, ctx: { orgId, userId: user.id } };
}

export async function withApiOrg(
  handler: (ctx: ApiOrgContext) => Promise<NextResponse>,
  { allowExpired = false }: { allowExpired?: boolean } = {},
): Promise<NextResponse> {
  const auth = await requireApiOrg();
  if (!auth.ok) return auth.response;

  try {
    if (!allowExpired && !(await orgHasAccess(auth.ctx.orgId))) {
      return apiError("Suscripción requerida", 402);
    }
    return await handler(auth.ctx);
  } catch (error) {
    // El detalle (errores de SQL, rutas internas…) solo va al log del servidor.
    console.error("API error:", error);
    return apiError("Error interno del servidor");
  }
}
