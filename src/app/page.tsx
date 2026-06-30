import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CalculatorIcon,
  CheckIcon,
  PackageIcon,
  PhoneIcon,
  SparklesIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
  {
    icon: CalendarDaysIcon,
    title: "Calendario de entregas",
    description:
      "Mira qué cakes se entregan o recogen cada día. Nunca cruces ni olvides un pedido.",
    tone: "bg-primary/10 text-primary",
  },
  {
    icon: CalculatorIcon,
    title: "Costos y precios reales",
    description:
      "Calcula el costo de cada cake —ingredientes, mano de obra y empaque— para fijar precios con margen.",
    tone: "bg-chart-2/15 text-chart-2",
  },
  {
    icon: PackageIcon,
    title: "Inventario y empaque",
    description:
      "Controla materias primas y cajas con alertas de stock bajo y lista de compra automática.",
    tone: "bg-chart-3/15 text-chart-3",
  },
  {
    icon: PhoneIcon,
    title: "Confirmaciones por WhatsApp",
    description:
      "Confirma pedidos a tus clientes con un mensaje listo, directo desde la ficha del pedido.",
    tone: "bg-chart-4/15 text-chart-4",
  },
];

export default function Home() {
  return (
    <div className="dashboard-gradient flex min-h-dvh flex-col">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-chart-4 text-primary-foreground shadow-sm shadow-primary/30">
            <SparklesIcon className="size-4.5" />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">
            Dolce Oliv
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="rounded-xl"
            render={<Link href="/login" />}
          >
            Iniciar sesión
          </Button>
          <Button className="rounded-xl" render={<Link href="/signup" />}>
            Empezar gratis
          </Button>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-5">
        <section className="flex flex-col items-center pt-12 pb-16 text-center sm:pt-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card/70 px-3 py-1 text-xs font-semibold text-primary backdrop-blur">
            <SparklesIcon className="size-3.5" />
            Para pastelerías que crecen
          </span>
          <h1 className="mt-5 max-w-2xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            El panel dulce para gestionar tu pastelería
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">
            Pedidos, recetas, costos, inventario y entregas — todo en un solo lugar,
            hecho para reposteras que venden cakes por encargo.
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
            <Button
              size="lg"
              className="rounded-xl"
              render={<Link href="/signup" />}
            >
              Crear mi pastelería
              <ArrowRightIcon />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-xl bg-card/60"
              render={<Link href="/login" />}
            >
              Iniciar sesión
            </Button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckIcon className="size-3.5 text-chart-2" />
            Sin tarjeta · Configúralo en minutos
          </p>
        </section>

        {/* Features */}
        <section className="grid w-full gap-4 pb-20 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm backdrop-blur-sm"
            >
              <span
                className={`flex size-11 items-center justify-center rounded-xl ${feature.tone}`}
              >
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-semibold">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </section>

        {/* CTA */}
        <section className="mb-20 w-full">
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary/20 via-accent/45 to-chart-3/25 px-6 py-12 text-center">
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-6 right-8 text-7xl opacity-30 select-none"
            >
              🧁
            </span>
            <h2 className="relative font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Hornea rico. Gestiona fácil.
            </h2>
            <p className="relative mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Empieza hoy y lleva el control de tu pastelería sin hojas de cálculo.
            </p>
            <Button
              size="lg"
              className="relative mt-6 rounded-xl"
              render={<Link href="/signup" />}
            >
              Empezar gratis
              <ArrowRightIcon />
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} Dolce Oliv · Pastelería de cakes 🍰</p>
        <div className="flex items-center gap-4">
          <Link href="/login" className="hover:text-foreground">
            Iniciar sesión
          </Link>
          <Link href="/signup" className="hover:text-foreground">
            Crear cuenta
          </Link>
        </div>
      </footer>
    </div>
  );
}
