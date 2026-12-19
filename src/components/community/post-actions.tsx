"use client";

import { useOptimistic, useTransition } from "react";
import { BookmarkIcon, HeartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { setLike, setSaved } from "@/lib/community/actions";
import type { Post } from "@/lib/community/types";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export function PostActions({ post }: { post: Post }) {
  const t = useT();
  const [, startTransition] = useTransition();
  const [state, update] = useOptimistic(
    { liked: post.liked, likes: post.likes, saved: post.saved },
    (current, patch: Partial<{ liked: boolean; likes: number; saved: boolean }>) => ({
      ...current,
      ...patch,
    }),
  );

  function toggleLike() {
    const liked = !state.liked;
    startTransition(async () => {
      update({ liked, likes: state.likes + (liked ? 1 : -1) });
      await setLike(post.id, liked);
    });
  }

  function toggleSaved() {
    const saved = !state.saved;
    startTransition(async () => {
      update({ saved });
      await setSaved(post.id, saved);
    });
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="lg"
        aria-pressed={state.liked}
        aria-label={t("Me gusta")}
        onClick={toggleLike}
      >
        <HeartIcon className={cn(state.liked && "fill-primary text-primary")} />
        <span className="tabular-nums">{state.likes}</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="lg"
        aria-pressed={state.saved}
        onClick={toggleSaved}
      >
        <BookmarkIcon className={cn(state.saved && "fill-primary text-primary")} />
        {state.saved ? t("Guardada") : t("Guardar")}
      </Button>
    </div>
  );
}
