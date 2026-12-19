import Image from "next/image";
import Link from "next/link";

import { CakeSliceIcon, CherriesIcon, WhiskIcon } from "@/components/brand-icons";
import { PriceCalculator } from "@/components/landing/price-calculator";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { billingConfig, siteConfig } from "@/config/site";
import { formatPrice, getPlanPrices } from "@/lib/billing/stripe";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const heading = "font-heading text-5xl leading-[1.08] text-balance sm:text-6xl";
const pop =
  "h-13 rounded-full px-7 text-base font-bold transition-[translate,box-shadow] hover:brightness-100 active:translate-y-1 active:shadow-none";
const popLight = cn(pop, "bg-white text-brand shadow-[-3px_5px_0_var(--color-brand-deep)]");
const popBrand = cn(pop, "bg-brand text-white shadow-[-3px_5px_0_var(--color-brand-deep)]");

export default async function Home() {
  const [t, prices] = await Promise.all([getT(), getPlanPrices()]);
  const chef = siteConfig.chef.name;
  const days = billingConfig.trialDays;
  const trial = t("Probar {days} días gratis", { days });

  const ticker = [
    { text: t("Recetas de la chef"), Icon: WhiskIcon },
    { text: t("Costos claros"), Icon: CakeSliceIcon },
    { text: t("Entregas a tiempo"), Icon: CherriesIcon },
    { text: t("Comunidad de pasteleras"), Icon: WhiskIcon },
    { text: t("Invita y gana meses gratis"), Icon: CakeSliceIcon },
  ];

  const tools = [
    { title: t("Calendario de entregas"), text: t("Ves qué se entrega o recoge cada día, con el saldo pendiente de cada pedido.") },
    { title: t("Inventario"), text: t("Te avisa cuando un ingrediente o una caja está por agotarse.") },
    { title: t("Clientes"), text: t("Guardas su historial y confirmas pedidos por WhatsApp con un mensaje listo.") },
    { title: t("Equipo"), text: t("Invitas a quien te ayuda para que trabajen con los mismos datos.") },
  ];

  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-brand-ink">
      <div className="bg-brand text-white">
        <header className={cn(wrap, "flex flex-wrap items-center justify-between gap-3 py-5")}>
          <span className="flex items-center gap-2 font-heading text-2xl">
            <CherriesIcon className="size-9" />
            {siteConfig.name}
          </span>
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="bg-white text-brand-ink" />
            <Link
              href="/login"
              className="rounded-sm font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white"
            >
              {t("Iniciar sesión")}
            </Link>
          </div>
        </header>

        <section
          className={cn(
            wrap,
            "grid items-center gap-14 pt-8 pb-20 lg:grid-cols-[1.5fr_1fr] lg:gap-20 lg:pb-24",
          )}
        >
          <div>
            <h1 className="font-heading text-[clamp(3.1rem,7vw,6.25rem)] leading-[1.06] text-balance">
              {t("Aprende con la chef {chef}. Vende tus cakes con orden.", { chef })}
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed">
              {t("Sus recetas paso a paso, las herramientas para llevar tu negocio y una comunidad de pasteleras que también venden. Todo en una suscripción.")}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button className={popLight} render={<Link href="/signup" />}>
                {trial}
              </Button>
              <span>{t("Sin tarjeta para empezar")}</span>
            </div>
          </div>
          <Image
            src="/brand/glaze.webp"
            alt={t("Glaseado de cereza cayendo sobre un cake blanco")}
            width={1024}
            height={1280}
            preload
            sizes="(min-width: 1024px) 30rem, 85vw"
            className="tilt-in mx-auto w-[85%] max-w-[30rem] lg:w-full"
          />
        </section>
      </div>

      <div className="overflow-hidden py-5 text-brand">
        <div className="marquee flex w-max">
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
              {ticker.map(({ text, Icon }) => (
                <li key={text} className="flex items-center font-heading text-2xl whitespace-nowrap">
                  {text}
                  <Icon className="mx-6 size-8" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <main>
        <section id="recetas" className="grid md:grid-cols-2">
          <div
            aria-hidden
            className="flex h-[36rem] items-center justify-center gap-[3%] overflow-hidden bg-brand-deep lg:h-[46rem]"
          >
            <span className="slide-word font-heading text-[6rem] sm:text-[8rem] md:text-[6.5rem] leading-none text-brand [writing-mode:vertical-rl] rotate-180 lg:text-[12rem]">
              {t("Crea")}
            </span>
            <Image
              src="/brand/cake.webp"
              alt=""
              width={673}
              height={1417}
              sizes="20rem"
              className="h-[82%] w-auto shrink-0 md:max-lg:h-[68%]"
            />
            <span className="slide-word font-heading text-[6rem] sm:text-[8rem] md:text-[6.5rem] leading-none text-brand [writing-mode:vertical-rl] lg:text-[12rem]">
              {t("Vende")}
            </span>
          </div>
          <div className="flex flex-col justify-center bg-brand-blush px-5 py-16 sm:px-12 lg:px-16">
            {siteConfig.chef.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={siteConfig.chef.photo}
                alt={t("Chef {chef}", { chef })}
                className="mb-8 aspect-square w-40 object-cover"
              />
            ) : null}
            <h2 className={cn(heading, "max-w-[14ch] text-brand")}>
              {t("La cocina de {chef}, abierta para ti", { chef })}
            </h2>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed">
              {t("{chef} publica sus recetas con ingredientes, pasos y fotos. Guardas las que quieras repetir, preguntas en los comentarios y ves lo que otras pasteleras ya probaron.", { chef })}
            </p>
            <Button className={cn(popBrand, "mt-8 self-start")} render={<Link href="/signup" />}>
              {trial}
            </Button>
          </div>
        </section>

        <section id="negocio" className={cn(wrap, "py-20 lg:py-28")}>
          <h2 className={cn(heading, "text-brand")}>{t("Sabes cuánto ganas con cada cake")}</h2>
          <p className="mt-5 mb-10 max-w-[58ch] text-lg leading-relaxed">
            {t("Mueve los valores con uno de tus cakes. En la plataforma, el costo sale de tu inventario y se actualiza cuando sube un precio.")}
          </p>
          <PriceCalculator />
          <dl className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => (
              <div key={tool.title}>
                <dt className="font-heading text-2xl text-brand">{tool.title}</dt>
                <dd className="mt-2 leading-relaxed">{tool.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="comunidad" className="grid md:grid-cols-2">
          <div className="flex flex-col justify-center gap-12 bg-brand px-5 py-16 text-white sm:px-12 lg:px-16 lg:py-24">
            <div>
              <h2 className={heading}>{t("Conoce a otras que hacen lo mismo que tú")}</h2>
              <p className="mt-5 max-w-[48ch] text-lg leading-relaxed">
                {t("Pregunta, muestra tus cakes y encuentra pasteleras por ciudad o especialidad.")}
              </p>
            </div>
            <div>
              <h3 className="font-heading text-3xl">{t("Invita y gana meses gratis")}</h3>
              <p className="mt-3 max-w-[48ch] text-lg leading-relaxed">
                {t("Comparte tu enlace. Cuando tu invitada haga su primer pago, tú ganas un mes gratis.")}
              </p>
            </div>
          </div>
          <div className="relative min-h-[24rem]">
            <Image
              src="/brand/table.webp"
              alt={t("Varias pasteleras sirven sus cakes en una misma mesa")}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className={cn(wrap, "flex flex-wrap items-end justify-between gap-10 py-20 lg:py-28")}>
          <div>
            <h2 className={cn(heading, "text-brand")}>{t("Un solo plan, con todo incluido")}</h2>
            {prices.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                {prices.map((price) => (
                  <li key={price.id}>
                    <span className="font-heading text-4xl">{formatPrice(price)}</span>{" "}
                    {price.interval === "year" ? t("al año") : t("al mes")}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4 text-lg">
              {t("Prueba {days} días gratis. Cancela cuando quieras.", { days })}
            </p>
          </div>
          <Button className={popBrand} render={<Link href="/signup" />}>
            {trial}
          </Button>
        </section>
      </main>

      <footer className="bg-brand-deep text-white">
        <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-4 py-8")}>
          <span className="flex items-center gap-2 font-heading text-2xl">
            <CherriesIcon className="size-8" />
            {siteConfig.name}
          </span>
          <span className="text-sm">
            © {new Date().getFullYear()} {siteConfig.name}
          </span>
        </div>
      </footer>
    </div>
  );
}
