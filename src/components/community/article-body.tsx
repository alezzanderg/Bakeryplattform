import Link from "next/link";
import { LightbulbIcon } from "lucide-react";

import { parseArticle, parseInline } from "@/lib/community/article";

function Rich({ text }: { text: string }) {
  return parseInline(text).map((part, index) =>
    part.type === "bold" ? (
      <strong key={index} className="font-semibold text-foreground">
        {part.text}
      </strong>
    ) : part.type === "link" ? (
      <Link
        key={index}
        href={part.href}
        className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
      >
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}

/** El texto de un artículo de la chef. */
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="max-w-[68ch] space-y-5 text-[1.0625rem] leading-[1.75] text-foreground/85">
      {parseArticle(body).map((block, index) => {
        switch (block.type) {
          case "heading":
            return (
              <h2 key={index} className="pt-5 font-heading text-2xl leading-tight text-foreground">
                <Rich text={block.text} />
              </h2>
            );
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List
                key={index}
                className={
                  block.ordered
                    ? "list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary"
                    : "list-disc space-y-2 pl-6 marker:text-primary"
                }
              >
                {block.items.map((item, i) => (
                  <li key={i} className="pl-1">
                    <Rich text={item} />
                  </li>
                ))}
              </List>
            );
          }
          case "note":
            return (
              <aside
                key={index}
                className="flex gap-3 rounded-2xl border-l-4 border-primary bg-brand-blush/70 px-5 py-4 text-brand-ink dark:bg-primary/15 dark:text-foreground"
              >
                <LightbulbIcon aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                <p>
                  <Rich text={block.text} />
                </p>
              </aside>
            );
          default:
            return (
              <p key={index}>
                <Rich text={block.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
