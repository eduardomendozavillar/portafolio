# Privacidad y datos personales

Este documento describe qué datos toca el sitio, cuáles se publican a propósito
y cuáles no. Aplica al repositorio y a la instancia en producción
(`portafolio-psi-five-95.vercel.app`).

## Principio

Se publica **solo lo que ya es público o hace falta para buscar trabajo**.
Todo lo demás se queda afuera del sitio, del repositorio y de los binarios que
sirve el navegador.

## Qué se publica (a propósito)

| Dato | Dónde | Por qué |
| --- | --- | --- |
| Nombre completo | Hero, metadata, JSON-LD | identidad profesional |
| Ciudad (`Santa Marta, Colombia`) | sección Ahora | contexto laboral; el CV lo declara |
| Foto de perfil | `public/images/profile-*` | identificación ante recruiters |
| CV en PDF (ES/EN) | `public/cv/` | es el entregable del sitio |
| Perfiles públicos (GitHub, LinkedIn) | `src/data/socials.ts`, JSON-LD `sameAs` | contacto y verificación |
| Trayectoria, estudios y certificaciones | `src/data/*` | contenido del CV |

## Qué NO se publica

- **Teléfono.** No aparece en el sitio, ni en el CV servido, ni en el repositorio.
- **Dirección exacta.** Solo ciudad.
- **Documentos de identidad, números de radicado institucional o datos internos
  de empleadores.** El contenido de SGDI se limita a lo descriptivo.
- **Datos de terceros.** El formulario recolecta mensajes de visitantes; no se
  publican ni se exportan.

## El email de contacto: decisión consciente

El email está en `src/components/CommandPalette.tsx` para la acción *copiar
email*, así que **viaja en el bundle del cliente** y un scraper puede leerlo.
Se acepta porque:

1. ya es público en el perfil de GitHub y en el CV, y
2. es la vía de contacto que el sitio promete.

Si en algún momento se quiere dejar de exponerlo, el cambio es moverlo a una
Route Handler que lo devuelva bajo demanda (o eliminarlo y dejar solo el
formulario). No requiere tocar nada más.

## Cookies

Una sola: `ev-lang` (`es` | `en`, `path=/`, 1 año, `SameSite=Lax`). Guarda la
preferencia de idioma. **No** es analítica, no identifica al visitante, no se
comparte con terceros y no hay banner porque no hay seguimiento.

## Formulario de contacto

- **Qué guarda:** nombre, email y mensaje, en Firestore, solo para responder.
- **Protecciones:** validación con zod, campo honeypot oculto y rate limit en
  memoria (3/min por instancia).
- **Qué NO hace:** no envía el email del visitante a ningún servicio de
  marketing, no lo agrega a listas, no lo expone en el HTML.
- **Baja:** cualquier persona puede pedir el borrado de su mensaje; se elimina
  desde la consola de Firestore.
- **Notificación:** Resend envía un aviso al buzón del titular. El remitente
  depende del dominio verificado en Resend (ver *Pendientes*).

## Secretos y credenciales

- `.env*` está en `.gitignore` y **nunca** se commiteó: verificado sobre el
  árbol actual y sobre el historial de archivos.
- El repositorio no contiene tokens, claves privadas ni service accounts. No hay
  patrones de credenciales en el árbol versionado.
- Los valores viven en `.env.local` (local) y en las variables de entorno de
  Vercel (producción). Los nombres están listados en el README; los valores
  nunca.
- `FIREBASE_SERVICE_ACCOUNT` otorga acceso a Firestore: debe estar como
  **Secret** en Vercel, no como *Config*.

### Si se filtra una credencial

1. Rotarla en el proveedor (GitHub, Vercel, Firebase) — la rotación invalida la
   filtrada, que es lo que realmente corta el acceso.
2. Revisar los logs del proveedor por uso anómalo.
3. Actualizar el valor en Vercel y redesplegar.
4. No hace falta reescribir la historia de git por un token ya revocado; sí
   hace falta si lo filtrado es un dato personal que nunca debió publicarse.

## Terceros

| Servicio | Qué recibe | Nota |
| --- | --- | --- |
| Vercel | hosting y logs de request | retención según su plan |
| Google Firestore | nombre, email y mensaje del formulario | acceso solo server-side |
| Resend | destinatario y cuerpo del aviso | remitente a verificar con dominio propio |
| GitHub / LinkedIn | enlaces salientes | perfiles del titular |
| DataCamp / IT Colombia | enlaces de verificación de certificados | públicos |

No hay analytics, ni píxeles, ni fonts de terceros: las tipografías se sirven
desde el propio dominio vía `next/font`.

## Higiene del repositorio

- Sin rutas absolutas con nombre de usuario en archivos versionados.
- Sin capturas que muestren datos personales de terceros.
- **Los archivos personales salen del repositorio**: el CV y las fotos de perfil
  se sirven desde un host externo (`NEXT_PUBLIC_ASSETS_BASE_URL`), así el repo
  queda con código y datos del proyecto. Ver *Archivos personales fuera del
  repositorio* en el README.
- Lo único que aún se genera desde el repo es la tarjeta social (`og/`), que es
  una pieza gráfica con el nombre, no una fotografía.

## Verificación después de cada deploy

Un `200` no prueba que el cambio esté arriba: el edge de Vercel puede servir un
estático del deploy anterior mientras el HTML ya muestra el código nuevo. Se
verifica con **marcadores del código nuevo** en el HTML y, para assets, con un
cache-buster y un reintento antes de diagnosticar.
