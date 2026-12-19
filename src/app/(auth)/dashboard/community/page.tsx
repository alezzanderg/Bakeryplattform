import type { Metadata } from "next";
import Link from "next/link";
import { UsersIcon } from "lucide-react";

import { CommunityPost } from "@/components/community/community-post";
import { CommunityComposer } from "@/components/community/forms";
import { Pagination, parsePage } from "@/components/community/pagination";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { requireMember } from "@/lib/billing/access";
import { getPosts } from "@/lib/community/queries";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Comunidad") };
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ user, isChef }, params, t] = await Promise.all([
    requireMember(),
    searchParams,
    getT(),
  ]);
  const page = parsePage(params.page);
  const { posts, hasMore } = await getPosts(user.id, "community", { page });

  return (
    <DashboardPageContainer className="max-w-3xl">
      <DashboardPageHeader
        title={t("Comunidad")}
        description={t("Pregunta, comparte tus cakes y conoce a otras pasteleras que venden como tú.")}
        actions={
          <Button
            variant="outline"
            size="lg"
            render={<Link href="/dashboard/community/people" />}
           
          >
            <UsersIcon />
            {t("Conocer pasteleras")}
          </Button>
        }
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <CommunityComposer />
        </DashboardPanelContent>
      </DashboardPanel>

      {posts.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-muted-foreground">
          {t("Todavía no hay publicaciones. Preséntate y cuenta qué cakes haces.")}
        </p>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <CommunityPost
              key={post.id}
              post={post}
              canDelete={isChef || post.author.id === user.id}
            />
          ))}
        </div>
      )}

      <Pagination page={page} hasMore={hasMore} href={(n) => `/dashboard/community?page=${n}`} />
    </DashboardPageContainer>
  );
}
