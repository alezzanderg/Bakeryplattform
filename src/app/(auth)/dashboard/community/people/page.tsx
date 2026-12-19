import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, MapPinIcon } from "lucide-react";

import { Avatar } from "@/components/community/avatar";
import { ProfileForm } from "@/components/community/forms";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireMember } from "@/lib/billing/access";
import { getDirectory, getProfile } from "@/lib/community/queries";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Pasteleras") };
}

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ user }, params, t] = await Promise.all([requireMember(), searchParams, getT()]);
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const [people, profile] = await Promise.all([getDirectory(search), getProfile(user.id)]);

  return (
    <DashboardPageContainer>
      <Link
        href="/dashboard/community"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a la comunidad")}
      </Link>
      <DashboardPageHeader
        title={t("Pasteleras")}
        description={t("Encuentra colegas por ciudad o especialidad y escríbeles por Instagram.")}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <form className="flex gap-2">
            <Input
              name="q"
              type="search"
              defaultValue={search}
              aria-label={t("Nombre, ciudad o especialidad")}
              placeholder={t("Nombre, ciudad o especialidad")}
              className="h-10 rounded-xl bg-card"
            />
            <Button type="submit" size="lg" className="h-10">
              {t("Buscar")}
            </Button>
          </form>

          {people.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {search
                ? t("Nadie coincide con «{q}».", { q: search })
                : t("Aún no hay perfiles visibles. Completa el tuyo para ser la primera.")}
            </p>
          ) : (
            <ul className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-card">
              {people.map((person) => (
                <li key={person.author.id} className="flex gap-4 p-5">
                  <Avatar author={person.author} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold">{person.author.name}</p>
                    {person.specialty ? <p className="text-sm">{person.specialty}</p> : null}
                    {person.city ? (
                      <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPinIcon className="size-3.5" />
                        {person.city}
                      </p>
                    ) : null}
                    {person.bio ? (
                      <p className="max-w-prose pt-1 text-sm whitespace-pre-line text-muted-foreground">
                        {person.bio}
                      </p>
                    ) : null}
                  </div>
                  {person.instagram ? (
                    <a
                      href={`https://instagram.com/${person.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-fit text-sm font-semibold text-primary hover:underline"
                    >
                      @{person.instagram}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <DashboardPanel>
          <DashboardPanelHeader title={t("Tu perfil")} />
          <DashboardPanelContent>
            <ProfileForm profile={profile} />
          </DashboardPanelContent>
        </DashboardPanel>
      </div>
    </DashboardPageContainer>
  );
}
