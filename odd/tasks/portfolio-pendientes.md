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

### S5 — Performance sin cambio visual (agregado tras el cierre de S1-S4)

El plan `portfolio-mejoras` había apostado a la hidratación y falló. El TBT medido venía de `Style & Layout` (~2.1 s) sobre 1137 nodos de DOM, incluidas una sección de Habilidades de 2172 px y una de Certificaciones de 542 px que nadie estaba mirando.

**Regla**: las secciones que arrancan bajo el fold no calculan layout ni pintan hasta acercarse al viewport.

```css
main section:not(#inicio):not(#proyectos) {
  content-visibility: auto;
  contain-intrinsic-size: auto 900px;
}
```

- `#inicio` queda afuera (es la primera pantalla) y `#proyectos` también: la contención de paint que impone `content-visibility` rompería el `position: sticky` del panel de proyectos.
- Las alturas de reserva se midieron por sección a 412×915 y se fijaron por id; `auto` hace que el navegador recuerde la real después del primer render.

**Medición (3 corridas, mediana, misma máquina y protocolo)**:

| | antes | después (local) | después (producción, 4 corridas) |
| --- | --- | --- | --- |
| perf | 68 | **90** | **83** (86 / 86 / 79 / 66) |
| TBT | 3590 ms | **361 ms** | **707 ms** (523 / 534 / 879 / 4192) |
| LCP | 2289 ms | 2167 ms | 1904 ms |
| CLS | 0.000 | 0.000 | 0.000 |
| a11y / BP / SEO | 100 | 100 | 100 / 100 / 100 |

Residual conocido: al recorrer la página entera por primera vez el documento crece ~434 px porque las alturas de reserva son estimaciones; no produce CLS y se corrige solo después de la primera pasada.

**L4** — 2026-12-08: S5 commiteado (`26e2cb9`) y desplegado. Dos lecciones de método: (1) el loop de verificación de deploy buscaba `/_next/static/css/*.css`, pero Next 16 sirve `/_next/static/immutable/chunks/*.css` — el chequeo falló en falso durante 5 minutos y la primera medición de producción (60/72/68, TBT hasta 10 s) fue con la máquina cargada, no con el código viejo; verificar el CSS real antes de interpretar números. (2) Incluso con hardware fijo, una de cada cuatro corridas se dispara (66 de perf, TBT 4192 ms entre 86/86/79): la mediana es el único resumen honesto, nunca una corrida suelta.

**L5** — 2026-12-08: corregido un defecto del commit `26e2cb9`. Los placeholders por sección **nunca se aplicaron**: el selector de grupo `main section:not(#inicio):not(#proyectos)` tiene 2 IDs de especificidad y le ganaba a `#habilidades` (1 ID), así que el navegador siempre usó los 900 px genéricos. Efecto medido: el documento crecía 434 px a 412 px de ancho y **encogía 843 px** a 1280 px al recorrerlo. El selector pasó a una lista explícita de secciones (solo `content-visibility`), con las alturas por id en reglas separadas y un breakpoint ≥768 px con sus propias medidas. Verificado en el navegador: `contain-intrinsic-size` computa `auto 2172px` a 412 y `auto 1262px` a 1280; el delta del documento quedó en **-8 px** y **-7 px** respectivamente. Gates: 141 pass / 3 skip, tsc 0, lint 0 errores; local perf 85 / TBT 529 ms de mediana.

**L6** — 2026-12-08, cierre de la medición: con **7 corridas** en producción la mediana es **84 de perf** (68, 84, 90, 93, 78, 85, 66 → min 66, max 93) y **TBT 595 ms** (mediana de 3366, 595, 385, 282, 918, 568, 3036), LCP ~1.9 s, a11y/BP/SEO 100. Las mediciones intermedias de 3 corridas (83 y luego 70) eran muestras del mismo estado, no cambios de código: en este entorno una tanda corta puede moverse 20 puntos. **Regla para el futuro: 7 corridas o no hay número.**

Resumen del arco completo de performance en producción: 71 (pre-branch, medición histórica) → 70 con U4 → **84** con `content-visibility` y los placeholders corregidos; TBT 1580 → 2407 → **595 ms**.
