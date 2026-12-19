"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// El script de next-themes debe ejecutarse solo desde el HTML del servidor.
// En el navegador React 19 avisa por cada <script> que renderiza, así que ahí
// se marca como datos.
const scriptProps =
  typeof window === "undefined" ? undefined : { type: "application/json" };

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={scriptProps} {...props}>
      {children}
    </NextThemesProvider>
  );
}
