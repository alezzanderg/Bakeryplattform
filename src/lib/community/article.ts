/**
 * Formato sencillo para los artículos de la chef, pensado para escribirse en
 * un cuadro de texto sin aprender Markdown completo:
 *
 *   ## Subtítulo
 *   - elemento de lista        1. paso numerado
 *   > recuadro destacado
 *   **negrita**  y  [enlace](/dashboard/products)  (solo enlaces de la app)
 *
 * Una línea en blanco separa los párrafos.
 */

export type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "note"; text: string };

export type Inline =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string };

const BULLET = /^[-*]\s+/;
const NUMBER = /^\d+[.)]\s+/;

export function parseArticle(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };

  for (const raw of body.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    const last = blocks.at(-1);
    if (!line) {
      flush();
    } else if (line.startsWith("#")) {
      flush();
      blocks.push({ type: "heading", text: line.replace(/^#+\s*/, "") });
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      flush();
      const ordered = NUMBER.test(line);
      const item = line.replace(ordered ? NUMBER : BULLET, "");
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item);
      else blocks.push({ type: "list", ordered, items: [item] });
    } else if (line.startsWith(">")) {
      flush();
      const text = line.replace(/^>\s*/, "");
      if (last?.type === "note") last.text += ` ${text}`;
      else blocks.push({ type: "note", text });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks.filter((block) => block.type === "list" || block.text);
}

/** Negritas y enlaces. Solo enlaza rutas de la propia app («/…»). */
export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*|\[(.+?)\]\(([^()\s]+)\)/g;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > index) parts.push({ type: "text", text: text.slice(index, match.index) });
    if (match[1]) parts.push({ type: "bold", text: match[1] });
    else if (/^\/(?!\/)/.test(match[3])) parts.push({ type: "link", text: match[2], href: match[3] });
    else parts.push({ type: "text", text: match[2] });
    index = match.index + match[0].length;
  }
  if (index < text.length) parts.push({ type: "text", text: text.slice(index) });
  return parts;
}
