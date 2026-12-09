# portfolio-mejoras — rueda, textos, tarjeta social, performance y deuda

Branch: `feat/portfolio-mejoras` (se crea al arrancar T1; `master` en `ae60c6c`).
Creado 2026-12-08. Plan aprobado por el usuario; **sin cambios de código todavía**.

## Specs

### S1 — La tarjeta de actividad no puede contradecirse

Hoy la misma tarjeta dice dos cosas distintas:

- Encabezado: `<b>82</b> días con actividad de desarrollo en el último año` (`src/i18n/dictionary.ts:94`).
- Centro de la rueda: `19 DÍAS ACTIVOS` (`src/i18n/dictionary.ts:96`, valor `contributionsActiveDays`).

`82` es `contributionsTotal` (contribuciones), `19` es `contributionsActiveDays` (días).

**Regla**: el número que precede al rótulo nombra su propia unidad.

- ES: `82 contribuciones en el último año` / centro `días activos`.
- EN (`dictionary.ts:244-246`): `82 contributions in the last year` / centro `active days`.

### S2 — La data de actividad se refresca al publicar

`src/data/contributions.ts` tiene `contributionsFetchedAt = "2026-11-21T02:14:28.980Z"` y su último día es `2026-11-20`.

**Regla**: antes del commit de la unidad se corre `node scripts/fetch-contributions.mjs` y el archivo queda con la fecha del día; esa fecha se anota en el Log.

No se agrega UI de "actualizado el …" — fuera de alcance.

### S3 — Registro único: voseo en todo el español

Hoy (`src/i18n/dictionary.ts:132-133`), en medio de un sitio en voseo (`Preferís`, `Tocá`, `encontrás`):

> "¿Tiene un proyecto en mente o quiere conversar? Escríbame y responderé a la brevedad."

**Regla**: "¿Tenés un proyecto en mente o querés conversar? Escribime y te respondo a la brevedad."

El inglés no cambia.

### S4 — "Spec-Driven Development" sale del sitio

Decisión previa del usuario (Engram #234): SDD se reemplaza por "Desarrollo con IA (ODD · RDD · MCP · Skills)". Cinco ocurrencias:

| Archivo | Línea | Contexto |
| --- | --- | --- |
| `src/data/profile.ts` | 19 | párrafo Sobre mí (ES) |
| `src/data/profile.ts` | 26 | párrafo Sobre mí (EN) |
| `src/data/skills.ts` | 44 | entry de Habilidades |
| `src/i18n/dictionary.ts` | 38 | subline del hero (ES) |
| `src/i18n/dictionary.ts` | 188 | subline del hero (EN) |

**Regla**: ES "Desarrollo con IA (ODD · RDD · MCP · Skills)"; EN "AI-driven development (ODD · RDD · MCP · Skills)". La entry de skills conserva la categoría "Herramientas y métodos".

### S5 — Título de la experiencia actual — RESUELTO SIN CAMBIO

Hoy la sección Experiencia abre con **"Apoyo administrativo"** (2022 — Actualidad, E.S.E Hospital Universitario Julio Méndez Barreneche), mientras la descripción habla de soporte técnico, mantenimiento de hardware/software, gestión de incidentes, optimización de equipos y SGDI.

**Decisión D2 (usuario, 2026-12-08): dejarlo como está.** El título no se toca: respeta el texto verbatim del CV v2. T7 queda sin efecto.

### S6 — Tarjeta social al compartir el link

`src/app/layout.tsx` exporta solo `title` y `description`: no hay `openGraph` ni `twitter`.

**Regla**:

- `metadataBase` (URL de producción) para que las imágenes resuelvan absolutas.
- `openGraph`: title, description, url, siteName `EV.`, locale `es_CO`, type `website`, images 1200×630.
- `twitter`: `summary_large_image`.
- Imagen generada por `scripts/generate-og.mjs` con sharp, misma paleta y marca que `scripts/generate-icon.mjs` (charcoal `#1c1c1c`, bone `#ede6db`, barber red `#b3261e`).

**Verificación**: HTML servido con `og:image` absoluta + `twitter:card`; test que importa `metadata` de `@/app/layout` y afirma las claves.

### S7 — Secciones estáticas sin JS de componente

Hoy 24/24 componentes de `src/` llevan `"use client"`. `SobreMi`, `Experiencia`, `Educacion`, `Habilidades`, `Certificaciones` y `Ahora` son contenido estático que solo necesita el diccionario.

**Regla**:

- Esas seis secciones se renderizan en el servidor.
- El idioma viaja por cookie `ev-lang` (1 año, default `es`); el `layout` (server) la lee y resuelve el diccionario.
- El toggle sigue siendo client: mantiene `aria-pressed`, `<html lang>` y refresca con `router.refresh()`.
- Ningún string de UI cambia de contenido por esto.

**Criterio de éxito**: Lighthouse móvil sobre producción medido antes (baseline, T13) y después (T18) → Performance ≥ 90 sin bajar Accessibility/SEO/BP de 100. Baseline esperado según #238: perf 71, TBT 1.58 s.

### S8 — Deuda barata

- **`/api/projects` muerta**: devuelve `[]`; el cliente muestra un spinner que resuelve en nada. Se elimina la ruta, el `fetch` y el estado (opción B del backlog, Engram #73).
- **Assets sin referencias**: `public/CV_Eduardo_Mendoza_Ingeniero_IA.pdf`, `public/{vercel,next,file,globe,window}.svg`.
- **Lint**: 3 errores preexistentes — `src/app/page.tsx` (jsx-no-comment-textnodes), `src/components/ui/SectionHeading.tsx` (idem), `src/i18n/LanguageProvider.tsx` (set-state-in-effect). `npm run verify` hoy no puede pasar.
- **Credenciales** (acción del usuario, no del agente): rotar el PAT de GitHub y el token de Vercel; `FIREBASE_SERVICE_ACCOUNT` de *Config* a *Secret* en Vercel.

## Tasks

| ID | Spec | Task | Route | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1 | Test RED: el rótulo del encabezado nombra la unidad de `contributionsTotal` | inline | — |
| T2 | S1 | Copy ES/EN del rótulo | inline | U1 |
| T3 | S2 | Regenerar `contributions.ts` con el script y anotar la fecha | inline | U1 |
| T4 | S1-S2 | Gates (suite + tsc + build) y commit de U1 | inline | U1 |
| T5 | S3 | Voseo en el bloque de Contacto | inline | U2 |
| T6 | S4 | SDD → "Desarrollo con IA" en las 5 ocurrencias | inline | U2 |
| T7 | S5 | **Dropped**: D2 resuelto como "dejar como está" | — | — |
| T8 | S3-S5 | Gates y commit de U2 | inline | U2 |
| T9 | S6 | `scripts/generate-og.mjs` + `public/og/ev-1200x630.png` | inline | U3 |
| T10 | S6 | `metadataBase`, `openGraph`, `twitter` en `layout.tsx` | inline | U3 |
| T11 | S6 | Test de metadata + verificación del HTML servido | inline | U3 |
| T12 | S6 | Gates y commit de U3 | inline | U3 |
| T13 | S7 | Baseline: 3 corridas de Lighthouse móvil sobre producción, promediadas | inline | — |
| T14 | S7 | S7: helper de locale server (`cookies()`), tests del resolvedor | writer | U4 |
| T15 | S7 | Convertir las 6 secciones a server components | writer | U4 |
| T16 | S7 | Toggle: cookie + `router.refresh()`, `aria-pressed` y `<html lang>` intactos | writer | U4 |
| T17 | S7 | Gates completos | inline | U4 |
| T18 | S7 | Lighthouse después; comparar contra T13 | inline | U4 |
| T19 | S7 | Commit de U4 (slice propio: toca i18n y layout) | inline | U4 |
| T20 | S8 | Eliminar `/api/projects`, su `fetch` y su estado vacío | inline | U5 |
| T21 | S8 | Borrar los 6 assets sin referencias | inline | U5 |
| T22 | S8 | Arreglar los 3 errores de lint | inline | U5 |
| T23 | S8 | Rotación de tokens (usuario) + verificación del secret en Vercel | block | — |
| T24 | S8 | Gates y commit de U5 | inline | U5 |

**Fuera de este plan** (candidatos siguientes, no ejecutar acá): command palette bilingüe, JSON-LD Person + sitemap/robots, dominio propio, eyebrow duplicado (`// SOBRE MÍ` + `SOBRE MÍ`), certificaciones con link pendiente, monograma de respaldo del ícono de Express.

## Log

**L1** — Pedido del usuario, verbatim: "dale papu con los 5 crea el plan".

**L2** — El plan cubre las 5 mejoras que el usuario aprobó tras la revisión ("tienes algunas sugerencias de mejoras" → "no hagas nada solo dame sugerencias y por que la suggerencia y que puedes mejorar en la pagina"). El alcance se limita a esas cinco unidades; todo lo demás queda listado como fuera de alcance.

**L3** — Evidencia levantada el 2026-12-08: `contributionsFetchedAt = 2026-11-21T02:14:28.980Z`; `contributionsTotal = 82`; `contributionsActiveDays = 19`; `dictionary.ts:94` rotula "días" sobre `contributionsTotal`; `dictionary.ts:132` en usted contra `:136` en voseo; `profile.ts:19,26`, `skills.ts:44`, `dictionary.ts:38,188` con "Spec-Driven Development"; `layout.tsx` sin `openGraph`/`twitter`; 24/24 archivos de `src/` con `"use client"`; `/api/projects` responde `[]` en producción; `npm run lint` = 4 errores observados en esta sesión, 3 de ellos preexistentes en archivos no tocados.

**L4** — Línea base de producción observada hoy: título `EV. · Eduardo Mendoza`, `icon.png` 200 (512×512), `/cv/..._FullStack_ES.pdf` y `_EN.pdf` 200, `/favicon.ico` 404. Gates al cierre de la sesión anterior: suite 129 pass / 4 skip, tsc 0, build OK.

**L5** — 2026-12-08, ejecución: U1 commiteado (`753fa84`) — rótulo "contribuciones en el último año" ES/EN y data regenerada (161 contribuciones / 24 días activos, último día 2026-12-08). U2 ejecutado con S3+S4; **S5/D2 resuelto por el usuario como "dejarlo como está"**, T7 descartado — el título "Apoyo administrativo" queda por fidelidad al CV v2. `Spec-Driven Development` ya no aparece en `src/` (grep vacío); la entry de skills ahora lleva `en.name` porque su etiqueta es prosa y no un nombre propio.

**L6** — 2026-12-08: U2 commiteado (`05ced18`). U3 ejecutado: metadata movida a `src/app/metadata.ts` (testeable sin `next/font`) con `metadataBase` + `openGraph` + `twitter`; tarjeta generada por `scripts/generate-og.mjs` usando `scripts/lib/brand.mjs` (paleta compartida con el ícono); `src/app/metadata.test.ts` verifica base absoluta, protocolo OG, `twitter.card` y que la imagen declarada exista y mida 1200×630. Verificado en servidor local: `og:image` absoluta `…/og/ev-1200x630.png` (200, 32.743 bytes), `og:image:width/height`, `twitter:card` presente.

**L7** — 2026-12-08: U3 commiteado (`525e4d2`). U5 ejecutado y commiteado (`9a092ae`): fuera la ruta `/api/projects`, `fetchProjects`, el merge/dedupe, los estados loading/error del diccionario y los tests que dependían de fixtures remotos (ahora asertan contra `featuredGitHubProjects`); borrados el CV viejo y los cinco SVG del scaffold; los dos eyebrows `// …` pasaron a expresión con `aria-hidden`, lo que además elimina la duplicidad que leían los lectores de pantalla. Suite 129 pass / 3 skip (bajó uno: la integración de `/api/projects`), tsc 0, build OK. Lint: de 4 errores a **1** — el restante (`LanguageProvider` set-state-in-effect) desaparece estructuralmente en U4, no se parchea. Nota de tooling: al borrar la ruta, `.next/types/validator.ts` queda apuntando al módulo inexistente y rompe `tsc` hasta hacer `rm -rf .next`; no es un error de fuente. **T23 (rotación de tokens) queda pendiente del usuario.**

**L8** — 2026-12-08, cierre: U4 commiteado (`9ca30ec`) y las 5 unidades en producción (merge ff `ae60c6c..9ca30ec`, Vercel DEPLOY propagado). Marcadores verificados en producción: `<title>EV. · Eduardo Mendoza</title>`, "contribuciones en el último año" ×1, "Desarrollo con IA (ODD" ×1, **"Spec-Driven Development" ×0**, "Escribime y te respondo" ×1, `og:image` absoluta 200, `/api/projects` **404**, CV viejo **404**, CV ES/EN **200**.

**S7 NO cumplió su criterio** (perf ≥90). Evidencia medida, 3 corridas por build, mediana:

| Build | perf | TBT | LCP | TTFB | Style & Layout |
| --- | --- | --- | --- | --- | --- |
| antes de U4 (`9a092ae`, local) | 66 | 3082 ms | 2518 ms | 26 ms | — |
| después de U4 (`9ca30ec`, local) | 68 | 3590 ms | 2289 ms | 152 ms | 2143 ms |
| E1 decor apagado (local, no commiteado) | 69 | 2746 ms | 2176 ms | — | 1755 ms |
| **producción post-branch** | **70** | **2407 ms** | **1930 ms** | **92 ms** | 1949 ms |
| producción pre-branch (#238) | 71 | 1580 ms | — | — | — |

Conclusiones que valen para el próximo intento:
1. **La hipótesis de S7 era falsa**: las seis secciones eran 4 KB de 165 KB de JS (165 → 161 KB). El TBT vive en `Style & Layout` (~1.9-2.1 s) y `Other` (~2.4 s), no en la hidratación.
2. **El instrumento local no sirve para A/B**: el mismo build varió 12 puntos de perf y 3,5× en TBT. Producción es más estable (62-71) pero tampoco distingue cambios chicos.
3. **Lo que sí queda de U4** (motivo para conservarlo): el idioma llega en el primer paint (sin flash), LCP bajó a 1930 ms, y el lint quedó en 0 errores. El TTFB dinámico cuesta ~90 ms en Vercel, estable.
4. **El próximo intento de perf es de diseño, no de código**: 1137 nodos de DOM, `.bg-dust`/`.bg-wordmark`/`.bg-figure` pintando el viewport, rueda de 371 paths, y una animación no compuesta en `header.sticky > div.absolute`. E1 midió el decor completo en ~840 ms de TBT: es el primer candidato, pero exige aprobar cambios visuales.
5. T23 (rotación de tokens) sigue pendiente del usuario: es lo único abierto del plan.
