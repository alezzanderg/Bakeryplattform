import { DashboardPanel, DashboardPanelContent } from "@/components/dashboard/dashboard-panel";
import { deleteComment } from "@/lib/community/actions";
import type { Comment } from "@/lib/community/types";
import { formatDateTime } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n/server";

import { Avatar } from "./avatar";
import { CommentForm, DeleteButton } from "./forms";

export async function Comments({
  postId,
  comments,
  userId,
  canModerate,
}: {
  postId: string;
  comments: Comment[];
  userId: string;
  canModerate: boolean;
}) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);

  return (
    <DashboardPanel>
      <DashboardPanelContent className="space-y-6">
        <h2 className="text-lg font-semibold">
          {t("Comentarios ({n})", { n: comments.length })}
        </h2>
        <ul className="space-y-5">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <Avatar author={comment.author} />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{comment.author.name}</span>{" "}
                  <span className="text-muted-foreground">
                    {formatDateTime(comment.createdAt, locale)}
                  </span>
                </p>
                <p className="mt-0.5 text-sm leading-relaxed break-words whitespace-pre-line">
                  {comment.body}
                </p>
              </div>
              {comment.author.id === userId || canModerate ? (
                <DeleteButton
                  id={comment.id}
                  action={deleteComment}
                  label={t("Borrar comentario")}
                  question={t("¿Borrar este comentario?")}
                />
              ) : null}
            </li>
          ))}
        </ul>
        <CommentForm postId={postId} />
      </DashboardPanelContent>
    </DashboardPanel>
  );
}
