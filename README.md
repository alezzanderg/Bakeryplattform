# Plataforma para pasteleras

SaaS por suscripción, en español e inglés: gestión del negocio (pedidos, costos,
inventario, clientes, equipo), recetas de la chef, comunidad y referidos.
Next.js 16, Neon (Postgres y Auth), Stripe y Vercel Blob.

## Puesta en marcha

1. `npm install`
2. Crea `.env.local` a partir de `.env.example`. Si las variables están en Vercel,
   marca el entorno *Development* en cada una y ejecuta `npx vercel env pull .env.local`.
3. `npm run db:migrate`. **Ejecútalo también en producción antes de desplegar.**
4. `npm run dev`

`npm test` prueba suscripciones, referidos y comunidad en un Postgres en memoria.

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Nombre de la plataforma, chef, días de prueba | `src/config/site.ts` |
| Traducciones | `src/lib/i18n/en.ts` (el texto en español es la clave) |
| Quién publica recetas y modera | variable `CHEF_EMAILS` |
| Precios | Stripe |

Para un texto nuevo usa `t("Texto en español")` y añade su traducción a `en.ts`.
Si falta, TypeScript no compila.

## Stripe

1. Crea un producto con un precio mensual y otro anual, y un cupón para referidas.
2. Activa el portal de clientes y el límite de una suscripción por cliente en Checkout.
3. Crea un webhook a `/api/stripe/webhook` con estos eventos:
   `checkout.session.completed`, `customer.subscription.created`,
   `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`,
   `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created`.
4. Copia las claves e identificadores a las variables de `.env.example`.

Para dar acceso gratis a una pastelería: `complimentary = true` en `public.subscriptions`.
