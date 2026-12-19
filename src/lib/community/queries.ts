import "server-only";

import { sql } from "@/lib/db";
import {
  EMPTY_PROFILE,
  type Author,
  type ChefRecipe,
  type Comment,
  type Post,
  type PostKind,
  type Profile,
} from "./types";

const PAGE_SIZE = 12;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const iso = (value: unknown) => new Date(value as string).toISOString();

function mapAuthor(row: Record<string, unknown>): Author {
  return {
    id: row.author_id as string,
    name: (row.author_name as string) || "·",
    image: (row.author_image as string) ?? null,
  };
}

function mapPost(row: Record<string, unknown>): Post {
  return {
    id: row.id as string,
    kind: row.kind as PostKind,
    author: mapAuthor(row),
    body: row.body as string,
    imageUrl: (row.image_url as string) ?? null,
    recipe: (row.recipe as ChefRecipe) ?? null,
    createdAt: iso(row.created_at),
    likes: Number(row.likes),
    comments: Number(row.comments),
    liked: Boolean(row.liked),
    saved: Boolean(row.saved),
  };
}

// $1 = usuaria que consulta
const POST_SELECT = `
  select p.*, u.name as author_name, u.image as author_image,
    (select count(*) from public.post_likes l where l.post_id = p.id) as likes,
    (select count(*) from public.post_comments c where c.post_id = p.id) as comments,
    exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = $1) as liked,
    exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = $1) as saved
  from public.posts p
  join neon_auth."user" u on u.id = p.author_id
  where p.deleted_at is null`;

export async function getPosts(
  userId: string,
  kind: PostKind,
  { page = 1, savedOnly = false }: { page?: number; savedOnly?: boolean } = {},
): Promise<{ posts: Post[]; hasMore: boolean }> {
  const rows = await sql.query(
    `${POST_SELECT} and p.kind = $2
      and (not $3::boolean or exists (
        select 1 from public.post_saves s where s.post_id = p.id and s.user_id = $1))
     order by p.created_at desc, p.id
     limit $4 offset $5`,
    [userId, kind, savedOnly, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  );
  return {
    posts: rows.slice(0, PAGE_SIZE).map(mapPost),
    hasMore: rows.length > PAGE_SIZE,
  };
}

export async function getPost(
  userId: string,
  kind: PostKind,
  id: string,
): Promise<Post | null> {
  if (!UUID.test(id)) return null;
  const rows = await sql.query(`${POST_SELECT} and p.kind = $2 and p.id = $3`, [
    userId,
    kind,
    id,
  ]);
  return rows[0] ? mapPost(rows[0]) : null;
}

export async function getComments(postId: string): Promise<Comment[]> {
  const rows = await sql`
    select c.*, u.name as author_name, u.image as author_image
    from public.post_comments c
    join neon_auth."user" u on u.id = c.author_id
    where c.post_id = ${postId}
    order by c.created_at`;
  return rows.map((row) => ({
    id: row.id as string,
    author: mapAuthor(row),
    body: row.body as string,
    createdAt: iso(row.created_at),
  }));
}

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    bio: row.bio as string,
    city: row.city as string,
    specialty: row.specialty as string,
    instagram: row.instagram as string,
    listed: Boolean(row.listed),
  };
}

export async function getProfile(userId: string): Promise<Profile> {
  const [row] = await sql`select * from public.profiles where user_id = ${userId}`;
  return row ? mapProfile(row) : EMPTY_PROFILE;
}

/** Pasteleras que eligieron aparecer en el directorio. */
export async function getDirectory(
  search: string,
): Promise<(Profile & { author: Author })[]> {
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await sql`
    select p.*, u.id as author_id, u.name as author_name, u.image as author_image
    from public.profiles p
    join neon_auth."user" u on u.id = p.user_id
    where p.listed
      and (u.name ilike ${pattern} or p.city ilike ${pattern} or p.specialty ilike ${pattern})
    order by u.name
    limit 100`;
  return rows.map((row) => ({ ...mapProfile(row), author: mapAuthor(row) }));
}
