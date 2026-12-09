# portfolio-pendientes — palette bilingüe, SEO estructurado, credenciales y limpieza

Branch: `feat/portfolio-pendientes` (se crea al arrancar T1; `master` en `de9b091`).
Creado 2026-12-08. Pedido del usuario: "Dale con lo pendiente".

Alcance: lo que quedó fuera del plan `portfolio-mejoras` y **no** depende de las cuentas del usuario. Los tokens (T23 del plan anterior) siguen siendo acción del usuario: no se rotan acá.

## Specs

### S1 — El command palette habla el idioma de la página

Hoy `src/components/CommandPalette.tsx` tiene texto en español duro: título de acciones ("Descargar CV", "Copiar email", "Abrir GitHub"), grupos ("Navegación", "Proyectos", "Contacto"), hints ("Sección", "Proyecto destacado"), `aria-label` del input ("Buscar sección o proyecto"), "Sin resultados", "Copiado ✓" y las etiquetas de sección (`SECTIONS`). En inglés el sitio lo sigue mostrando en español.

**Regla**: todo string visible y todo `aria-label` del palette sale del diccionario (`t.palette.*`), en ES y EN. Las etiquetas de sección reusan `t.nav.*` (misma fuente que la nav del header). Los nombres propios (títulos de proyectos, plataformas, email) no se traducen.

### S2 — Solo las credenciales verificables se destacan

Hoy `Certificaciones` destaca cuatro credenciales, dos de ellas sin link (`noPublicLink: "Sin link público"`, `linkPending: "Link en camino"`), dentro de una sección que se describe como "credenciales verificables".

**Regla**: las tarjetas destacadas son solo las que tienen `url` verificable; las que no lo tienen viven en el `<details>` de "+14 certificaciones" (lectura completa, sin degradar el conteo total). No se inventa copy nuevo ni se borra ninguna entrada.

### S3 — Datos estructurados y rastreo

Hoy no hay JSON-LD, `sitemap.xml` ni `robots.txt`.

**Regla**: `src/app/layout.tsx` emite un `<script type="application/ld+json">` con schema `Person` (name, jobTitle, url, sameAs = socials, alumniOf CUN/SENA, knowsAbout desde las skills destacadas). Se agregan `src/app/sitemap.ts` y `src/app/robots.ts` de Next (rutas `/sitemap.xml` y `/robots.txt`), con la URL absoluta del sitio y permitiendo todo.

### S4 — Limpieza del árbol

Residuos sin commitear de sesiones viejas: `lh-prod-rebrand.json`, `mobile-heatmap.png`, `scripts/__mobile-check.mjs`. Branches ya mergeadas: `feat/portfolio-mejoras`, `feat/portfolio-motion`, `feat/portfolio-rebrand`, `feat/portfolio-recruiter`.

**Regla**: no queda ninguno de los tres archivos en el working tree; se borran las branches locales mergeadas (las remotas se dejan, borrarlas es decisión de publicación).

## Tasks

| ID | Spec | Task | Commit |
| --- | --- | --- | --- |
| T1 | S4 | Borrar los 3 residuos y las 4 branches mergeadas | — |
| T2 | S1 | Test RED: el palette en EN no muestra strings en español | — |
| T3 | S1 | `t.palette.*` en el diccionario (ES/EN) y consumo en `CommandPalette.tsx` | U1 |
| T4 | S1 | Gates y commit de U1 | U1 |
| T5 | S2 | Test RED: destacadas = credenciales con `url` | — |
| T6 | S2 | Ajuste de `Certificaciones` | U2 |
| T7 | S2 | Gates y commit de U2 | U2 |
| T8 | S3 | JSON-LD Person en el layout | U3 |
| T9 | S3 | `sitemap.ts` y `robots.ts` | U3 |
| T10 | S3 | Tests (JSON-LD con `Person`, sitemap con la URL del sitio) | U3 |
| T11 | S3 | Gates y commit de U3 | U3 |
| T12 | — | Push, verificación en producción y medición | — |

## Log

**L1** — Pedido del usuario, verbatim: "Dale con lo pendiente".

**L2** — Punto de partida: `master` en `de9b091`, suite 135 pass / 3 skip, tsc 0, lint 0 errores, producción con perf 70 (mediana de 3). Lo pendiente viene de la lista de cierre: palette bilingüe, JSON-LD/sitemap, certificaciones sin link, residuos y branches; más T23 (tokens) que queda del lado del usuario.

**L3** — 2026-12-08, cierre: las tres unidades en producción (`master` en `9f5888d`, Vercel DEPLOY propagado). Verificado en producción: `robots.txt` 200 con `Sitemap: …/sitemap.xml`; `sitemap.xml` 200 `application/xml` con `<loc>https://portafolio-psi-five-95.vercel.app</loc>`; JSON-LD `"@type":"Person"` con `jobTitle` en español y `sameAs` = GitHub + LinkedIn; **"Sin link público" ×0** en el HTML y Google ACE presente en el expander. Gates: suite **141 pass / 3 skip**, tsc 0, lint **0 errores** (152 warnings).

Commits: `f1c857c` palette bilingüe (S1), `5cabe29` credenciales verificables (S2), `cbf0c95` JSON-LD + sitemap + robots (S3), `9f5888d` doc. S4 (limpieza) no dejó commit: borró 3 residuos y 4 branches mergeadas.

Nota de método: separar U1 y U2 exigió reinsertar temporalmente los dos strings que U2 elimina del diccionario, commitear U1, y restaurarlos; si no, el commit intermedio no pasaba `tsc` porque `Certificaciones` todavía los usaba.

**Sigue abierto y es del usuario**: T23 — rotar el PAT de GitHub y el token de Vercel, y mover `FIREBASE_SERVICE_ACCOUNT` de Config a Secret. No se ejecutó acá: implica leer/regenerar material privado del usuario.
