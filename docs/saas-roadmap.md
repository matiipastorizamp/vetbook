# VetBook — Roadmap SaaS

> Última actualización: 2026-06-11

## Fases de lanzamiento

### FASE 1 — Funcional (Supabase conectado)
- [ ] Crear proyecto Supabase + ejecutar `supabase/schema.sql`
- [ ] Crear `.env` con credenciales (SUPABASE_URL + ANON_KEY)
- [ ] Conectar service layer al backend real (clinicas, slots, citas, mascotas)
- [ ] Onboarding: clínica puede crearse en DB y ver su dashboard
- [ ] SlotCreatorModal: UI para agregar slots desde Dashboard
- [ ] CRUD servicios desde Configuracion

### FASE 2 — Deployable
- [ ] `frontend/vercel.json` con rewrites SPA routing
- [ ] `frontend/index.html`: `lang="es"`, title real, meta description
- [ ] Deploy Vercel (frontend)
- [ ] Deploy Railway (backend, €5/mes)
- [ ] Dominio vetbook.es — Namecheap ~€10/año
- [ ] UptimeRobot: ping cada 5min (mantiene Supabase Free activo)
- [ ] Variables de entorno en producción (nunca VITE_ para secretos)

### FASE 3 — Legal (obligatorio España)
- [ ] iubenda Essential (€27/año): Privacidad + Términos + Cookies
- [ ] Banner de cookies con iubenda Cookie Solution
- [ ] Aviso Legal en footer (nombre/CIF/email)
- [ ] Email verification en Supabase Dashboard → Auth → Email

### FASE 4 — Monetización (SaaS real)
- [ ] Stripe cuenta + API keys en backend
- [ ] Tabla `suscripciones` en Supabase + columnas en `clinicas`
- [ ] Endpoint checkout + webhook en FastAPI
- [ ] Página `/precios` en frontend
- [ ] Trial 30 días con `trial_period_days: 30`
- [ ] Portal Stripe para gestión de suscripción

### FASE 5 — Calidad y crecimiento
- [ ] `npm install react-helmet-async` + meta tags por página
- [ ] JSON-LD `VeterinaryCare` para páginas de clínica
- [ ] Sitemap.xml desde FastAPI (clínicas activas)
- [ ] Sentry en frontend + backend (Free tier)
- [ ] Plausible Analytics (€9/mes, sin cookies)
- [ ] WhatsApp producción: Meta Business Manager verificado
- [ ] Security headers en vercel.json
- [ ] Rate limiting con slowapi en FastAPI

---

## Infraestructura y costes

| Servicio | Coste |
|----------|-------|
| Vercel (frontend) | €0 |
| Supabase (DB + Auth) | €0 → €25/mes cuando haya clientes |
| Railway (backend) | €5/mes |
| Resend (email) | €0 (3.000/mes) |
| iubenda (legal) | €27/año |
| Dominio .es | ~€10/año |
| UptimeRobot | €0 |
| Sentry | €0 |
| Plausible | €9/mes |
| Stripe | €0 (1,5% + €0,25 por transacción) |
| **Total MVP** | **~€12/mes** |

---

## Seguridad checklist

```
✅ Supabase anon key en frontend (correcto, pública por diseño)
✅ RLS habilitado en schema
❌ Service role key NUNCA en VITE_ vars
❌ CORS: cambiar localhost → dominio real
❌ Security headers: X-Frame-Options, CSP, etc.
❌ Rate limiting: slowapi en FastAPI
❌ Email verification en Supabase
```

---

## Modelo de precios propuesto

| Plan | Precio | Incluye |
|------|--------|---------|
| Básico | €29/mes | 1 vet, 50 citas/mes |
| Pro | €59/mes | 3 vets, citas ilimitadas, WhatsApp |
| Clínica | €99/mes | Equipo ilimitado, analytics, soporte |

---

## Notas legales España

- Aplican: GDPR + LOPD-GDD + LSSI-CE
- Organismo sancionador: AEPD (Agencia Española de Protección de Datos)
- Con Plausible Analytics (sin cookies): banner de cookies es opcional
- Con Google Analytics: requiere consentimiento explícito (complejo)
- Registro marca "VetBook" en OEPM: €148,76 (Clase 44, servicios veterinarios)
