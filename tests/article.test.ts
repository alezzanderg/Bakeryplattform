import { expect, test } from "vitest";

import { parseArticle, parseInline } from "@/lib/community/article";
import { readingMinutes } from "@/lib/community/types";

test("convierte el texto del artículo en bloques", () => {
  const body = [
    "## Qué entra en el costo",
    "",
    "Primera línea",
    "sigue el párrafo.",
    "",
    "- Ingredientes",
    "- Empaque",
    "1. Inventario",
    "2. Cakes",
    "> Tu trabajo",
    "> vale.",
  ].join("\r\n");
  expect(parseArticle(body)).toEqual([
    { type: "heading", text: "Qué entra en el costo" },
    { type: "paragraph", text: "Primera línea sigue el párrafo." },
    { type: "list", ordered: false, items: ["Ingredientes", "Empaque"] },
    { type: "list", ordered: true, items: ["Inventario", "Cakes"] },
    { type: "note", text: "Tu trabajo vale." },
  ]);
});

test("solo enlaza secciones de la app", () => {
  expect(parseInline("Ve a [Cakes](/dashboard/products) con **detalle**.")).toEqual([
    { type: "text", text: "Ve a " },
    { type: "link", text: "Cakes", href: "/dashboard/products" },
    { type: "text", text: " con " },
    { type: "bold", text: "detalle" },
    { type: "text", text: "." },
  ]);
  for (const href of ["https://otra.com", "//otra.com", "javascript:alert(1)"]) {
    expect(parseInline(`[aquí](${href})`).some((part) => part.type === "link")).toBe(false);
  }
});

test("calcula los minutos de lectura", () => {
  const text = { title: "", summary: "", ingredients: [], steps: [], body: "palabra ".repeat(450) };
  expect(readingMinutes(text)).toBe(2);
  expect(readingMinutes({ ...text, body: "" })).toBe(1);
});
