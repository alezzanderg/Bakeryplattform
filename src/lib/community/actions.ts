"use server";

import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireMember } from "@/lib/billing/access";
import { sql } from "@/lib/db";
import type { MessageKey } from "@/lib/i18n/core";
import { getT } from "@/lib/i18n/server";
import {
  postPath,
  type ChefPostFormat,
  type ChefRecipe,
  type PostKind,
  type RecipeText,
} from "./types";

export type FormState = { error?: string; ok?: boolean };

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const text = (data: FormData, name: string, max: number) =>
  String(data.get(name) ?? "").trim().slice(0, max);
const lines = (data: FormData, name: string) =>
  text(data, name, 8000)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

async function uploadImage(
  data: FormData,
): Promise<{ url: string | null } | { error: MessageKey }> {
  const file = data.get("image");
  if (!(file instanceof File) || file.size === 0) return { url: null };

  const extension = IMAGE_TYPES[file.type];
  if (!extension) return { error: "Usa una foto JPG, PNG o WebP." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "La foto no puede pasar de 4 MB." };

  try {
    const blob = await put(`posts/${crypto.randomUUID()}.${extension}`, file, {
      access: "public",
      contentType: file.type,
    });
    return { url: blob.url };
  } catch (error) {
    console.error("No se pudo subir la foto:", error);
    return { error: "No se pudo subir la foto. Inténtalo de nuevo o publica sin ella." };
  }
}

// ============================ Recetas de la chef =============================

function recipeFields(data: FormData, suffix: "Es" | "En", format: ChefPostFormat): RecipeText {
  const title = text(data, `title${suffix}`, 140);
  const summary = text(data, `summary${suffix}`, 600);
  if (format === "article") {
    return { title, summary, ingredients: [], steps: [], body: text(data, `body${suffix}`, 20000) };
  }
  return {
    title,
    summary,
    ingredients: lines(data, `ingredients${suffix}`),
    steps: lines(data, `steps${suffix}`),
  };
}

const isComplete = (recipe: RecipeText, format: ChefPostFormat) =>
  format === "article"
    ? Boolean(recipe.title && recipe.body)
    : Boolean(recipe.title && recipe.ingredients.length && recipe.steps.length);
const isStarted = (recipe: RecipeText) =>
  Boolean(recipe.title || recipe.summary || recipe.body || recipe.ingredients.length || recipe.steps.length);

/** Crea o edita (si llega `id`) una receta. Solo para la chef. */
export async function saveChefRecipe(
  _state: FormState,
  data: FormData,
): Promise<FormState> {
  const { user, isChef } = await requireMember();
  const t = await getT();
  if (!isChef) return { error: t("Solo la chef puede publicar recetas.") };

  const format: ChefPostFormat = data.get("format") === "article" ? "article" : "recipe";
  const article = format === "article";
  const es = recipeFields(data, "Es", format);
  const en = recipeFields(data, "En", format);
  if (!isComplete(es, format)) {
    return {
      error: article
        ? t("Añade título y texto del artículo en español.")
        : t("Añade título, ingredientes y pasos en español."),
    };
  }
  const startedEnglish = isStarted(en);
  if (startedEnglish && !isComplete(en, format)) {
    return {
      error: article
        ? t("Completa título y texto en inglés, o deja esa parte vacía.")
        : t("Completa título, ingredientes y pasos en inglés, o deja esa parte vacía."),
    };
  }

  const image = await uploadImage(data);
  if ("error" in image) return { error: t(image.error) };

  const minutes = Math.round(Number(data.get("minutes")));
  const recipe: ChefRecipe = {
    format,
    minutes: !article && minutes > 0 ? minutes : null,
    servings: article ? "" : text(data, "servings", 80),
    es,
    en: startedEnglish ? en : null,
  };
  const json = JSON.stringify(recipe);

  let id = text(data, "id", 36);
  if (id) {
    await sql`
      update public.posts
      set recipe = ${json}::jsonb, image_url = coalesce(${image.url}, image_url)
      where id = ${id} and kind = 'recipe' and deleted_at is null`;
  } else {
    const [row] = await sql`
      insert into public.posts (kind, author_id, image_url, recipe)
      values ('recipe', ${user.id}, ${image.url}, ${json}::jsonb)
      returning id`;
    id = row.id as string;
  }
  revalidatePath("/dashboard/chef");
  redirect(`/dashboard/chef/${id}`);
}

// ================================= Comunidad =================================

export async function createCommunityPost(
  _state: FormState,
  data: FormData,
): Promise<FormState> {
  const { user } = await requireMember();
  const t = await getT();
  const body = text(data, "body", 3000);
  if (!body) return { error: t("Escribe algo antes de publicar.") };

  const image = await uploadImage(data);
  if ("error" in image) return { error: t(image.error) };

  await sql`
    insert into public.posts (kind, author_id, body, image_url)
    values ('community', ${user.id}, ${body}, ${image.url})`;
  revalidatePath("/dashboard/community");
  return { ok: true };
}

async function findPost(id: string): Promise<{ id: string; kind: PostKind; author_id: string }> {
  const [post] = await sql`
    select id, kind, author_id from public.posts
    where id = ${id} and deleted_at is null`;
  if (!post) throw new Error("La publicación no existe.");
  return post as { id: string; kind: PostKind; author_id: string };
}

/** Borra una publicación: su autora, o la chef como moderadora. */
export async function deletePost(data: FormData) {
  const { user, isChef } = await requireMember();
  const post = await findPost(text(data, "id", 36));
  if (post.author_id !== user.id && !isChef) throw new Error("No autorizado.");

  await sql`update public.posts set deleted_at = now() where id = ${post.id}`;
  const list = post.kind === "recipe" ? "/dashboard/chef" : "/dashboard/community";
  revalidatePath(list);
  redirect(list);
}

export async function setLike(postId: string, liked: boolean) {
  const { user } = await requireMember();
  const post = await findPost(postId);
  if (liked) {
    await sql`
      insert into public.post_likes (post_id, user_id) values (${post.id}, ${user.id})
      on conflict do nothing`;
  } else {
    await sql`delete from public.post_likes where post_id = ${post.id} and user_id = ${user.id}`;
  }
  revalidatePath(postPath(post));
}

export async function setSaved(postId: string, saved: boolean) {
  const { user } = await requireMember();
  const post = await findPost(postId);
  if (saved) {
    await sql`
      insert into public.post_saves (post_id, user_id) values (${post.id}, ${user.id})
      on conflict do nothing`;
  } else {
    await sql`delete from public.post_saves where post_id = ${post.id} and user_id = ${user.id}`;
  }
  revalidatePath(postPath(post));
}

export async function addComment(
  _state: FormState,
  data: FormData,
): Promise<FormState> {
  const { user } = await requireMember();
  const t = await getT();
  const post = await findPost(text(data, "postId", 36));
  const body = text(data, "body", 1000);
  if (!body) return { error: t("Escribe un comentario.") };

  await sql`
    insert into public.post_comments (post_id, author_id, body)
    values (${post.id}, ${user.id}, ${body})`;
  revalidatePath(postPath(post));
  return { ok: true };
}

export async function deleteComment(data: FormData) {
  const { user, isChef } = await requireMember();
  const [comment] = await sql`
    delete from public.post_comments
    where id = ${text(data, "id", 36)} and (author_id = ${user.id} or ${isChef}::boolean)
    returning post_id`;
  if (comment) revalidatePath(postPath(await findPost(comment.post_id as string)));
}

export async function saveProfile(
  _state: FormState,
  data: FormData,
): Promise<FormState> {
  const { user } = await requireMember();
  const t = await getT();
  const instagram = text(data, "instagram", 60)
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?].*$/, "");
  if (instagram && !/^[\w.]{1,30}$/.test(instagram)) {
    return { error: t("Ese usuario de Instagram no es válido.") };
  }

  await sql`
    insert into public.profiles (user_id, bio, city, specialty, instagram, listed)
    values (${user.id}, ${text(data, "bio", 400)}, ${text(data, "city", 80)},
            ${text(data, "specialty", 80)}, ${instagram}, ${data.get("listed") != null})
    on conflict (user_id) do update set
      bio = excluded.bio, city = excluded.city, specialty = excluded.specialty,
      instagram = excluded.instagram, listed = excluded.listed`;
  revalidatePath("/dashboard/community/people");
  return { ok: true };
}
