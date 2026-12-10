# Portafolio — Eduardo Mendoza Villar

**Live:** [portafolio-psi-five-95.vercel.app](https://portafolio-psi-five-95.vercel.app)

Portafolio de una página, **bilingüe ES/EN**, construido con Next.js 16 (App
Router), TypeScript y Tailwind CSS v4. Pensado para recruiters: quién soy, qué
construí y cómo contactarme en menos de diez segundos.

> ¿Buscás la política de datos del sitio? → [docs/privacy.md](docs/privacy.md)
> ¿La guía de aprendizaje del proyecto? → [docs/setup.md](docs/setup.md)

---

## Identidad visual

Rebrand 2026 — **Charcoal / Bone / Barber Red**, sin gradientes ni neón:

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-paper` | `#1c1c1c` | fondo base |
| `--color-ink` | `#ede6db` | tipografía |
| `--color-accent` | `#ed6a5b` | texto de acento (AA sobre charcoal) |
| `--color-cta` | `#b3261e` | rellenos, bordes y CTA |
| `--color-paper-raised` | `#262626` | superficies elevadas |

Tipografía: **Anton** (display, condensada) + **Manrope** (cuerpo), ambas vía
`next/font`. La marca es **EV.** — ícono de pestaña generado desde los mismos
tokens (`scripts/generate-icon.mjs`).

## Qué hay en el sitio

- **Hero** — chip de disponibilidad, nombre en dos líneas, dial con foto, terminal `whoami`, CTAs (proyectos, CV, contacto)
- **Sobre mí / Experiencia / Educación / Ahora** — contenido verbatim del CV, bilingüe
- **Actividad** — rueda radial de contribuciones (53 semanas × 7 días) con detalle por día en `aria-live`
- **Proyectos** — cuatro destacados con panel sticky de vista previa, filtros por estado y tecnología, y lightbox
- **Certificaciones** — destacadas solo las que tienen link verificable; el resto detrás de un `<details>` nativo
- **Habilidades** — tiles con iconos de marca + marquee
- **Contacto** — formulario con validación, honeypot, rate limit y notificación por email

Extras: **command palette** (Ctrl/⌘ + K) con navegación, proyectos, copiar email
y descarga de CV; **selector ES\|EN** persistente en cookie.

## Arquitectura

- **Server Components por defecto.** Las secciones estáticas se renderizan en el
  servidor; los islotes cliente son los que tienen interacción real (header y
  toggle, palette, formulario, showcase, lightbox, rueda, FX).
- **Locale por cookie.** El `layout` (server) lee `ev-lang` y resuelve el
  diccionario; el toggle escribe la cookie y llama `router.refresh()`. Sin
  `localStorage`, sin flash de idioma.
- **Contenido tipado.** Todo el texto vive en `src/data/*` y `src/i18n/dictionary.ts`;
  no hay HTML suelto con copy.
- **Sin capa dinámica de proyectos.** Los cuatro destacados son datos
  versionados; no hay fetch de proyectos ni spinner.

## Performance

Medido con Lighthouse móvil sobre producción, **mediana de 7 corridas**
(una sola corrida no sirve: el mismo deploy puede dar 66 o 93).

| Métrica | Valor |
| --- | --- |
| Performance | **84** |
| TBT | **595 ms** |
| LCP | ~1.9 s |
| CLS | **0.000** |
| Accesibilidad / Best practices / SEO | 100 / 100 / 100 |

La clave es `content-visibility: auto` en las secciones que arrancan bajo el
fold (`src/app/globals.css`), con alturas de reserva medidas por breakpoint.
`#inicio` y `#proyectos` quedan afuera: la contención de paint rompería el
`position: sticky` del showcase.

## SEO y datos estructurados

- `src/app/metadata.ts` — `metadataBase`, Open Graph y Twitter Card.
- Tarjeta social 1200×630 generada con `scripts/generate-og.mjs`.
- JSON-LD `schema.org/Person` en el layout (`src/app/person-jsonld.ts`).
- `src/app/sitemap.ts` y `src/app/robots.ts` → `/sitemap.xml` y `/robots.txt`.

## Accesibilidad

`prefers-reduced-motion` respetado en toda animación; focus visible y trap en
diálogos; `aria-current` en la nav; `<html lang>` sincronizado con el idioma
activo; contraste AA en todo el texto (el rojo de texto es `#ed6a5b`, una
derivación AA-safe del `#b3261e`).

## Privacidad

Resumen: se publica **solo** lo que ya es público (nombre, ciudad, foto, CV,
perfiles de GitHub y LinkedIn). **No** se publica teléfono, dirección exacta ni
documentos. La cookie `ev-lang` guarda una preferencia, no rastrea. Detalle
completo, incluido qué guarda el formulario de contacto y qué hacer si se
filtra una credencial: **[docs/privacy.md](docs/privacy.md)**.

## Archivos personales fuera del repositorio

El repositorio lleva **código y datos del proyecto**, no archivos personales.
El CV en PDF y las fotos de perfil se sirven desde un host externo y el repo
solo guarda la ruta lógica:

- `src/config/assets.ts` resuelve cada asset con `assetUrl()`.
- Con `NEXT_PUBLIC_ASSETS_BASE_URL` definida, el sitio apunta al host externo y
  `next.config.ts` autoriza ese hostname para `next/image`.
- Sin la variable, usa las copias locales: el desarrollo funciona sin secretos y
  un deploy durante la migración no se rompe.

Migración (una vez): subir `CV_Eduardo_Mendoza_AIEngineer_{ES,EN}.pdf` y
`profile-dial-v7.webp` / `profile.webp` al host elegido, definir la variable en
Vercel, redesplegar y recién entonces borrar los binarios de `public/`.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
Vitest + Testing Library · Firebase/Firestore (solo mensajes de contacto) ·
Resend (notificaciones) · Vercel (deploy).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # suite completa (los de integración se saltan sin credenciales)
npm run typecheck
npm run lint
npm run build
npm run verify     # test + lint + build
```

**No hay `npm run dev` sin `.env.local`** si vas a usar el formulario: la ruta
`/api/contact` necesita las variables de la sección siguiente. El resto del
sitio funciona sin credenciales.

## Variables de entorno

Nombres únicamente — los valores viven en `.env.local` (ignorado por git) y en
Vercel. **Nunca se commitean.**

| Variable | Dónde | Para qué |
| --- | --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | server | Firestore (mensajes de contacto) |
| `RESEND_API_KEY` | server | notificación por email |
| `CONTACT_TO_EMAIL` | server | destinatario de la notificación |
| `NEXT_PUBLIC_ASSETS_BASE_URL` | cliente + build | host externo de CV y fotos (opcional; sin ella se usan las copias locales) |

## Scripts

| Script | Qué hace |
| --- | --- |
| `scripts/generate-icon.mjs` | regenera el ícono `EV.` (512×512) desde la paleta |
| `scripts/generate-og.mjs` | regenera la tarjeta social 1200×630 |
| `scripts/fetch-contributions.mjs` | refresca `src/data/contributions.ts` desde GitHub (requiere `gh` autenticado) |
| `scripts/optimize-project-images.mjs` | convierte capturas a webp |

Los tres primeros son reproducibles a propósito: si cambia la paleta o la
actividad, se vuelven a correr en vez de editar binarios a mano.

## API

- `POST /api/contact` — validación con zod, honeypot, rate limit en memoria
  (3/min por instancia) y notificación por Resend. Guarda el mensaje en
  Firestore.

No hay más rutas: la antigua `GET /api/projects` se eliminó porque devolvía `[]`
y el cliente mostraba un spinner que resolvía en nada.

## Deploy

Push a `master` → Vercel construye y despliega. Verificación honesta después de
cada deploy: los marcadores SSR del código nuevo en el HTML, no solo un `200`
(el edge puede tardar en propagar estáticos; ver `docs/privacy.md` § verificación).

## Documentación

| Documento | Contenido |
| --- | --- |
| [docs/privacy.md](docs/privacy.md) | datos personales, cookies, secretos, terceros |
| [docs/setup.md](docs/setup.md) | guía de aprendizaje del proyecto (español) |
| [odd/tasks/](odd/tasks/) | historial de features con specs, tareas y log de decisiones |
| [design/](design/) | sistema de diseño y artboards del rebrand |
| [AGENTS.md](AGENTS.md) | reglas para agentes que trabajen en este repo |
