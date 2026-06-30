/**
 * Formatea un teléfono al estilo de EE. UU.: (xxx) xxx-xxxx.
 * Acepta cualquier entrada; usa los últimos 10 dígitos. Si no hay 10 dígitos,
 * devuelve el valor original recortado.
 */
export function formatUsPhone(input: string | null | undefined): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");
  const ten = digits.slice(-10);
  if (ten.length !== 10) return input.trim();
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}
