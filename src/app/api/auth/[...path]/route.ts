import { auth } from "@/lib/auth/server";

// Proxy de las peticiones de Neon Auth (sign-in, sign-up, get-session, sign-out…).
export const { GET, POST } = auth.handler();
