import type { Locale } from "@/lib/i18n/core";

export type RecipeText = {
  title: string;
  summary: string;
  ingredients: string[];
  steps: string[];
  /** Solo en artículos: texto con «## subtítulo», «- lista» y «> recuadro». */
  body?: string;
};

/** Una receta, o un artículo tipo blog cuando no es una receta. */
export type ChefPostFormat = "recipe" | "article";

export type ChefRecipe = {
  /** Sin valor en las publicaciones anteriores a los artículos: son recetas. */
  format?: ChefPostFormat;
  minutes: number | null;
  servings: string;
  es: RecipeText;
  /** Null mientras no haya traducción: se muestra la versión en español. */
  en: RecipeText | null;
};

export type PostKind = "recipe" | "community";

export type Author = { id: string; name: string; image: string | null };

export type Post = {
  id: string;
  kind: PostKind;
  author: Author;
  body: string;
  imageUrl: string | null;
  recipe: ChefRecipe | null;
  createdAt: string;
  likes: number;
  comments: number;
  liked: boolean;
  saved: boolean;
};

export type Comment = {
  id: string;
  author: Author;
  body: string;
  createdAt: string;
};

export type Profile = {
  bio: string;
  city: string;
  specialty: string;
  instagram: string;
  listed: boolean;
};

export const EMPTY_PROFILE: Profile = {
  bio: "",
  city: "",
  specialty: "",
  instagram: "",
  listed: false,
};

export function recipeText(recipe: ChefRecipe, locale: Locale): RecipeText {
  return (locale === "en" && recipe.en) || recipe.es;
}

export const isArticle = (recipe: ChefRecipe) => recipe.format === "article";

/** Minutos de lectura de un artículo, a unas 200 palabras por minuto. */
export function readingMinutes(text: RecipeText): number {
  const words = `${text.summary} ${text.body ?? ""}`.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function postPath(post: { id: string; kind: PostKind }) {
  return post.kind === "recipe"
    ? `/dashboard/chef/${post.id}`
    : `/dashboard/community/${post.id}`;
}
