import type { Author } from "@/lib/community/types";
import { getInitials } from "@/lib/auth/session";

export function Avatar({ author }: { author: Author }) {
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-semibold text-primary"
    >
      {author.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={author.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : (
        getInitials(author.name)
      )}
    </span>
  );
}
