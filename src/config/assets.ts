/**
 * Política del repo: acá vive **código y datos del proyecto**, no archivos
 * personales. El CV en PDF y las fotos de perfil se sirven desde un host
 * externo (`NEXT_PUBLIC_ASSETS_BASE_URL`) y el repositorio solo guarda la ruta
 * lógica de cada uno.
 *
 * Sin la variable configurada, el sitio sigue usando las copias locales: así el
 * desarrollo funciona sin secretos y el deploy no se rompe durante la
 * migración. Cuando los archivos estén arriba, se borran del repo y la variable
 * queda como única fuente.
 */

const RAW_BASE = process.env.NEXT_PUBLIC_ASSETS_BASE_URL ?? "";
const BASE = RAW_BASE.replace(/\/+$/, "");

/** Resuelve la URL pública de un asset personal. */
export function assetUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return BASE ? `${BASE}${clean}` : clean;
}

/** Host del almacenamiento externo, o `null` si todavía no está configurado. */
export const ASSETS_HOST: string | null = (() => {
  if (!BASE) return null;
  try {
    return new URL(BASE).hostname;
  } catch {
    return null;
  }
})();

/** `true` cuando el sitio ya sirve los assets personales desde afuera. */
export const ASSETS_EXTERNAL = ASSETS_HOST !== null;
