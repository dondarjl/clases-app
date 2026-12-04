# Reservas de clases particulares — contexto del proyecto

> **Para quien retome esto en una sesión nueva (Claude o yo mismo):** lee este archivo entero antes de hacer nada. Es la fuente de verdad del proyecto. Al terminar cada sesión, actualiza las secciones **Estado**, **Decisiones** y **Registro de sesiones**.

## 1. La idea

App web para organizar mis clases particulares. Un alumno entra con un enlace, ve mis horas libres de la semana, elige un hueco y confirma. La app crea el evento en Google Calendar con un enlace de Google Meet, e invita al alumno por correo. Yo veo el mismo evento en mi calendario.

Proyecto con doble objetivo: que funcione para mis clases y **practicar y ganar experiencia** (también para el portfolio). Por eso prima la funcionalidad sobre la complejidad.

## 2. Requisitos

- Uso previsto: 3-4 alumnos. Sin cuentas ni login de alumnos.
- Acceso del alumno por enlace con código secreto: `/reservar?c=CODIGO`.
- El alumno ve los huecos libres de los próximos 7 días, en su zona horaria.
- Al confirmar: evento en mi Google Calendar + Meet + invitación por correo al alumno (la envía Google).
- No se puede reservar un hueco ocupado: se vuelve a comprobar justo antes de crear el evento.
- Coste 0 €: todo con servicios gratuitos.
- Cobro las clases (relevante para elegir hosting, ver Decisiones).

## 3. Disponibilidad por defecto

Zona horaria `Europe/Madrid`, clases de 1 hora, 2 h de antelación mínima.

| Días | Horario |
|---|---|
| Lunes a viernes | 16:00–20:00 |
| Sábado y domingo | 10:00–14:00 y 16:00–18:00 |
| Resto | Ocupado |

Se edita en `config/availability.ts`. Además, se descuenta lo que ya esté ocupado en mi Google Calendar (free/busy).

## 4. Stack y arquitectura

- **Next.js** (App Router, TypeScript): frontend y API routes en un solo proyecto.
- **Google Calendar API** (`googleapis`) con mi cuenta vía OAuth y *refresh token* en variables de entorno.
- **Sin base de datos:** mi Google Calendar es la fuente de verdad.
- **Sin servicio de emails:** Google envía la invitación con `sendUpdates=all`.
- `date-fns-tz` para zonas horarias.

```
app/reservar/page.tsx     UI del alumno (huecos, formulario, confirmación)
app/api/slots/route.ts    GET huecos libres (exige el código)
app/api/book/route.ts     POST crea evento con Meet e invita al alumno
lib/slots.ts              genera huecos candidatos y resta los ocupados
lib/google.ts             cliente de Calendar y consulta free/busy
config/availability.ts    horario, duración, antelación, zona horaria
scripts/get-refresh-token.mjs   obtiene el refresh token (una sola vez)
.env.example              variables necesarias
```

Variables de entorno: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `ACCESS_CODE`.

## 5. Decisiones

- **Stack:** Next.js + Google Calendar, sin base de datos (decidido).
- **Hosting: pendiente.** Vercel Hobby es solo para uso personal no comercial y yo cobro las clases, así que probablemente no encaja. Opciones a revisar: Cloudflare Pages/Workers, Netlify o Google Apps Script (hay que leer sus términos de uso comercial antes de elegir). Mientras tanto se desarrolla en local.
- **Gotcha OAuth:** si la app de Google Cloud se queda en modo "Testing", el refresh token caduca a los 7 días. Hay que publicarla "In production" (para uso personal basta, con un aviso de app no verificada al autorizar).

## 6. Limitaciones conocidas

- Google no envía correo de invitación al organizador (yo): el evento aparece directamente en mi calendario con el Meet. Un aviso por correo a mí se podría añadir con la API de Gmail.
- Doble reserva: la comprobación previa al insertar reduce el riesgo, pero no es una garantía total si dos alumnos confirman en el mismo instante (con 3-4 alumnos es asumible).

## 7. Estado

- [x] Planificación y decisiones de stack
- [x] Esqueleto del proyecto generado (código sin ejecutar aún)
- [x] Carpeta del proyecto en mi ordenador
- [ ] Crear proyecto Next.js, copiar archivos e instalar dependencias (`googleapis`, `date-fns-tz`)
- [ ] Google Cloud: proyecto, Calendar API, pantalla de consentimiento, credenciales OAuth
- [ ] Obtener `GOOGLE_REFRESH_TOKEN` y rellenar `.env.local`
- [ ] Probar en local: listar huecos y hacer una reserva real
- [ ] Revisar y arreglar errores del primer arranque
- [ ] Decidir hosting y desplegar
- [ ] Probar con un alumno real
- [ ] Mejoras opcionales: cancelar/reprogramar, recordatorios, duración variable, aviso por correo al organizador

## 8. Registro de sesiones

- **2026-12-03:** planificación, elección de stack gratuito, revisión de la política de Vercel Hobby, generación del esqueleto del proyecto y creación de este archivo.
