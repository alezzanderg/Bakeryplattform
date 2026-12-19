import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, NewspaperIcon, PencilIcon } from "lucide-react";

import { ArticleBody } from "@/components/community/article-body";
import { Avatar } from "@/components/community/avatar";
import { Comments } from "@/components/community/comments";
import { DeleteButton } from "@/components/community/forms";
import { PostActions } from "@/components/community/post-actions";
import { DashboardPageContainer } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { requireMember } from "@/lib/billing/access";
import { deletePost } from "@/lib/community/actions";
import { getComments, getPost } from "@/lib/community/queries";
import { isArticle, readingMinutes, recipeText } from "@/lib/community/types";
import { formatDateTime } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n/server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Recetas de {chef}", { chef: siteConfig.chef.name }) };
}

export default async function ChefRecipePage({ params }: Props) {
  const [{ user, isChef }, { id }, t, locale] = await Promise.all([
    requireMember(),
    params,
    getT(),
    getLocale(),
  ]);
  const post = await getPost(user.id, "recipe", id);
  if (!post?.recipe) notFound();

  const text = recipeText(post.recipe, locale);
  const comments = await getComments(post.id);
  const article = isArticle(post.recipe);

  const chefActions = isChef ? (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon"
        aria-label={article ? t("Editar artículo") : t("Editar receta")}
        render={<Link href={`/dashboard/chef/${post.id}/edit`} />}
      >
        <PencilIcon />
      </Button>
      <DeleteButton
        id={post.id}
        action={deletePost}
        label={t("Borrar publicación")}
        question={t("¿Borrar esta publicación? También se ocultarán sus comentarios.")}
      />
    </div>
  ) : null;

  if (article) {
    return (
      <DashboardPageContainer className="max-w-4xl">
        <Link
          href="/dashboard/chef"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          {t("Volver a Recetas")}
        </Link>

        <article className="overflow-hidden rounded-2xl border border-border/60 bg-card">
          <div className="space-y-6 px-6 pt-8 sm:px-12 sm:pt-12">
            <div className="flex items-start justify-between gap-4">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                <NewspaperIcon aria-hidden className="size-4" />
                {t("Artículo")}
              </p>
              {chefActions}
            </div>
            <h1 className="max-w-[22ch] font-heading text-4xl leading-[1.05] text-balance sm:text-5xl">
              {text.title}
            </h1>
            {text.summary ? (
              <p className="max-w-[60ch] text-xl leading-relaxed text-pretty text-muted-foreground">
                {text.summary}
              </p>
            ) : null}
            <div className="flex items-center gap-3 border-y border-border/60 py-4">
              <Avatar author={post.author} />
              <div className="text-sm">
                <p className="font-semibold">{post.author.name}</p>
                <p className="text-muted-foreground">
                  {formatDateTime(post.createdAt, locale)} ·{" "}
                  {t("{n} min de lectura", { n: readingMinutes(text) })}
                </p>
              </div>
            </div>
          </div>
          {post.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.imageUrl}
              alt=""
              className="mt-8 max-h-[26rem] w-full object-cover"
            />
          ) : null}
          <div className="space-y-10 px-6 py-10 sm:px-12">
            <ArticleBody body={text.body ?? ""} />
            <PostActions post={post} />
          </div>
        </article>

        <Comments postId={post.id} comments={comments} userId={user.id} canModerate={isChef} />
      </DashboardPageContainer>
    );
  }

  return (
    <DashboardPageContainer className="max-w-4xl">
      <Link
        href="/dashboard/chef"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Recetas")}
      </Link>

      <article className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        {post.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.imageUrl} alt={text.title} className="max-h-[28rem] w-full object-cover" />
        ) : null}
        <div className="space-y-8 p-6 sm:p-8">
          <header className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-heading text-3xl text-balance">{text.title}</h1>
              {chefActions}
            </div>
            {text.summary ? (
              <p className="max-w-prose leading-relaxed whitespace-pre-line text-muted-foreground">
                {text.summary}
              </p>
            ) : null}
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {post.recipe.minutes ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{t("Tiempo")}</dt>
                  <dd className="font-semibold">{post.recipe.minutes} min</dd>
                </div>
              ) : null}
              {post.recipe.servings ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{t("Porciones")}</dt>
                  <dd className="font-semibold">{post.recipe.servings}</dd>
                </div>
              ) : null}
            </dl>
          </header>

          <div className="grid gap-8 md:grid-cols-[2fr_3fr]">
            <section>
              <h2 className="mb-3 text-lg font-semibold">{t("Ingredientes")}</h2>
              <ul className="divide-y divide-border/60 text-sm">
                {text.ingredients.map((ingredient, index) => (
                  <li key={index} className="py-2">
                    {ingredient}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 text-lg font-semibold">{t("Preparación")}</h2>
              <ol className="list-decimal space-y-4 pl-5 leading-relaxed marker:font-semibold marker:text-primary">
                {text.steps.map((step, index) => (
                  <li key={index} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <PostActions post={post} />
        </div>
      </article>

      <Comments postId={post.id} comments={comments} userId={user.id} canModerate={isChef} />
    </DashboardPageContainer>
  );
}
