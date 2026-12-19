import Link from "next/link";
import { MessageCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { deletePost } from "@/lib/community/actions";
import { postPath, type Post } from "@/lib/community/types";
import { formatDateTime } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n/server";

import { Avatar } from "./avatar";
import { DeleteButton } from "./forms";
import { PostActions } from "./post-actions";

export async function CommunityPost({
  post,
  canDelete,
}: {
  post: Post;
  canDelete: boolean;
}) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);

  return (
    <article className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="space-y-4 p-5">
        <header className="flex items-center gap-3">
          <Avatar author={post.author} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{post.author.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatDateTime(post.createdAt, locale)}
            </p>
          </div>
          {canDelete ? (
            <DeleteButton
              id={post.id}
              action={deletePost}
              label={t("Borrar publicación")}
              question={t("¿Borrar esta publicación? También se ocultarán sus comentarios.")}
            />
          ) : null}
        </header>
        <p className="leading-relaxed break-words whitespace-pre-line">{post.body}</p>
      </div>
      {post.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.imageUrl} alt="" loading="lazy" className="max-h-[32rem] w-full object-cover" />
      ) : null}
      <footer className="flex items-center gap-1 px-3 py-2">
        <PostActions post={post} />
        <Button variant="ghost" size="lg" render={<Link href={postPath(post)} />}>
          <MessageCircleIcon />
          {t("Comentarios ({n})", { n: post.comments })}
        </Button>
      </footer>
    </article>
  );
}
