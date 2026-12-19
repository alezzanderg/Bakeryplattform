/**
 * Identidad de la plataforma. Es el ÚNICO lugar donde se escriben el nombre
 * de la marca y el de la chef: para renombrar la plataforma, cambia `name`.
 */
export const siteConfig = {
  name: "Dolce Oliv",
  chef: {
    name: "Constanza",
    /** Ruta en /public (p. ej. "/chef.jpg") o URL de Vercel Blob. */
    photo: null as string | null,
    instagram: null as string | null,
  },
} as const;

/** Reglas del negocio de la suscripción. Los precios viven en Stripe. */
export const billingConfig = {
  trialDays: 14,
  /** Días que se recuerda el enlace de referido antes del registro. */
  referralCookieDays: 60,
} as const;
