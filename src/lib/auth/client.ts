"use client";

import { createAuthClient } from "@neondatabase/auth/next";

// Cliente de navegador. Infiere el endpoint same-origin /api/auth.
// Úsalo en formularios para signIn / signUp / signIn.social / signOut.
export const authClient = createAuthClient();
