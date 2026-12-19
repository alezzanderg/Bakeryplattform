import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { Comments } from "@/components/community/comments";
import { CommunityPost } from "@/components/community/community-post";
import { DashboardPageContainer } from "@/components/dashboard";
import { requireMember } from "@/lib/billing/access";
import { getComments, getPost } from "@/lib/community/queries";
import { getT } from "@/lib/i18n/server";

export default async function CommunityPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ user, isChef }, { id }, t] = await Promise.all([requireMember(), params, getT()]);
  const post = await getPost(user.id, "community", id);
  if (!post) notFound();
  const comments = await getComments(post.id);

  return (
    <DashboardPageContainer className="max-w-3xl">
      <Link
        href="/dashboard/community"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a la comunidad")}
      </Link>
      <CommunityPost post={post} canDelete={isChef || post.author.id === user.id} />
      <Comments postId={post.id} comments={comments} userId={user.id} canModerate={isChef} />
    </DashboardPageContainer>
  );
}
