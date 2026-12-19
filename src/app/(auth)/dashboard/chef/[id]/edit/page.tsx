import { notFound } from "next/navigation";

import { ChefRecipeForm } from "@/components/community/forms";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { requireMember } from "@/lib/billing/access";
import { getPost } from "@/lib/community/queries";
import { isArticle } from "@/lib/community/types";
import { getT } from "@/lib/i18n/server";

export default async function EditChefRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ user, isChef }, { id }, t] = await Promise.all([requireMember(), params, getT()]);
  const post = isChef ? await getPost(user.id, "recipe", id) : null;
  if (!post?.recipe) notFound();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader title={isArticle(post.recipe) ? t("Editar artículo") : t("Editar receta")} />
      <DashboardPanel>
        <DashboardPanelContent>
          <ChefRecipeForm id={post.id} recipe={post.recipe} hasPhoto={Boolean(post.imageUrl)} />
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
