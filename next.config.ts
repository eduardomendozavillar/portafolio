import type { NextConfig } from "next";

/**
 * Los archivos personales (CV y fotos) no viven en el repositorio: se sirven
 * desde `NEXT_PUBLIC_ASSETS_BASE_URL` (ver `src/config/assets.ts`). Cuando la
 * variable está presente hay que autorizar su host para `next/image`; sin ella
 * el sitio usa las copias locales y no requiere configuración.
 */
function assetsHost(): { protocol: "http" | "https"; hostname: string } | null {
  const raw = process.env.NEXT_PUBLIC_ASSETS_BASE_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return {
      protocol: url.protocol === "http:" ? "http" : "https",
      hostname: url.hostname,
    };
  } catch {
    return null;
  }
}

const host = assetsHost();

const nextConfig: NextConfig = host
  ? {
      images: {
        remotePatterns: [{ ...host, pathname: "/**" }],
      },
    }
  : {};

export default nextConfig;
