import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpenIcon,
  ChefHatIcon,
  ClockIcon,
  HeartIcon,
  MessageCircleIcon,
  NewspaperIcon,
  PlusIcon,
} from "lucide-react";

import { Pagination, parsePage } from "@/components/community/pagination";
import { DashboardPageContainer, DashboardPageHeader } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { requireMember } from "@/lib/billing/access";
import { getPosts } from "@/lib/community/queries";
import { isArticle, readingMinutes, recipeText } from "@/lib/community/types";
import { getLocale, getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Recetas de {chef}", { chef: siteConfig.chef.name }) };
}

export default async function ChefRecipesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; saved?: string }>;
}) {
  const [{ user, isChef }, params, t, locale] = await Promise.all([
    requireMember(),
    searchParams,
    getT(),
    getLocale(),
  ]);
  const page = parsePage(params.page);
  const savedOnly = params.saved === "1";
  const { posts, hasMore } = await getPosts(user.id, "recipe", { page, savedOnly });

  const tabs = [
    { label: t("Todas"), href: "/dashboard/chef", active: !savedOnly },
    { label: t("Guardadas"), href: "/dashboard/chef?saved=1", active: savedOnly },
  ];

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Recetas de {chef}", { chef: siteConfig.chef.name })}
        description={t("Las recetas y consejos de la chef. Pregunta en los comentarios y guarda tus favoritos.")}
        actions={
          isChef ? (
            <Button size="lg" render={<Link href="/dashboard/chef/new" />}>
              <PlusIcon />
              {t("Nueva publicación")}
            </Button>
          ) : null
        }
      />

      <nav className="flex gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              tab.active
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {savedOnly
            ? t("Aún no has guardado recetas. Pulsa «Guardar» en la que quieras tener a mano.")
            : isChef
              ? t("Publica tu primera receta para que la vean las suscriptoras.")
              : t("{chef} publicará aquí sus recetas.", { chef: siteConfig.chef.name })}
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => {
            if (!post.recipe) return null;
            const text = recipeText(post.recipe, locale);
            const article = isArticle(post.recipe);
            return (
              <li key={post.id}>
                <Link
                  href={`/dashboard/chef/${post.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-secondary text-primary/50">
                    {post.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
                    ) : article ? (
                      <NewspaperIcon className="size-12" />
                    ) : (
                      <ChefHatIcon className="size-12" />
                    )}
                    {article ? (
                      <span className="absolute top-3 left-3 rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary shadow-sm">
                        {t("Artículo")}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex flex-1 flex-col gap-2 p-5">
                    <span className="text-lg leading-snug font-semibold group-hover:text-primary">
                      {text.title}
                    </span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">{text.summary}</span>
                    <span className="mt-auto flex gap-4 pt-2 text-sm text-muted-foreground tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <HeartIcon className={cn("size-4", post.liked && "fill-primary text-primary")} />
                        {post.likes}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MessageCircleIcon className="size-4" />
                        {post.comments}
                      </span>
                      {article ? (
                        <span className="flex items-center gap-1.5">
                          <BookOpenIcon className="size-4" />
                          {t("{n} min de lectura", { n: readingMinutes(text) })}
                        </span>
                      ) : post.recipe.minutes ? (
                        <span className="flex items-center gap-1.5">
                          <ClockIcon className="size-4" />
                          {post.recipe.minutes} min
                        </span>
                      ) : null}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Pagination
        page={page}
        hasMore={hasMore}
        href={(n) => `/dashboard/chef?page=${n}${savedOnly ? "&saved=1" : ""}`}
      />
    </DashboardPageContainer>
  );
}
