import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

export function parsePage(value: string | undefined) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 && page < 10_000 ? page : 1;
}

export async function Pagination({
  page,
  hasMore,
  href,
}: {
  page: number;
  hasMore: boolean;
  href: (page: number) => string;
}) {
  if (page === 1 && !hasMore) return null;
  const t = await getT();
  return (
    <nav className="flex justify-between">
      {page > 1 ? (
        <Button variant="outline" size="lg" render={<Link href={href(page - 1)} />}>
          {t("Más recientes")}
        </Button>
      ) : (
        <span />
      )}
      {hasMore ? (
        <Button variant="outline" size="lg" render={<Link href={href(page + 1)} />}>
          {t("Más antiguas")}
        </Button>
      ) : null}
    </nav>
  );
}
