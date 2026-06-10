# VetBook — Backend Real Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Conectar VetBook al backend real: Supabase Auth, datos reales, CRUD completo, y cron de notificaciones WhatsApp.

**Architecture:** Se introduce un service layer (`src/lib/services/`) que abstrae todas las llamadas a Supabase. Los componentes React no llaman a Supabase directamente — llaman a funciones del service layer. Esto hace el código testeable y facilita el cambio de mock a real sin tocar los componentes. Un AuthContext global gestiona la sesión.

**Tech Stack:** React + Supabase JS v2, Supabase Auth, FastAPI + APScheduler (cron), Twilio WABA.

**Bloqueante:** Necesitas credenciales de Supabase antes del Módulo 2. Sin ellas, el service layer y auth no funcionan.

---

## Módulo 1: Supabase Setup

**Pre-requisito de todo lo demás. Sin esto nada conecta.**

**Files:**
- Create: `frontend/.env`
- Verify: `supabase/schema.sql` (ya existe)

- [ ] **Step 1: Verificar que el schema SQL no está cargado aún**

Ir a Supabase Dashboard → SQL Editor. Ejecutar:
```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```
Expected: NO aparecen las tablas de VetBook (owners, clinicas, slots, mascotas, citas, servicios).

- [ ] **Step 2: Ejecutar schema.sql en Supabase**

Abrir `supabase/schema.sql`, copiar todo el contenido, pegarlo en SQL Editor de Supabase y ejecutar.

Expected: "Success. No rows returned" sin errores.

- [ ] **Step 3: Verificar tablas creadas**

```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
```
Expected: citas, clinicas, mascotas, owners, servicios, slots (6 tablas).

- [ ] **Step 4: Obtener credenciales**

En Supabase Dashboard → Settings → API:
- Project URL → `VITE_SUPABASE_URL`
- `anon` public key → `VITE_SUPABASE_ANON_KEY`

- [ ] **Step 5: Crear frontend/.env**

```
VITE_SUPABASE_URL=https://TU-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=TU-ANON-KEY
```

- [ ] **Step 6: Verificar conexión desde el navegador**

Abrir consola del navegador en localhost:5173 y ejecutar:
```js
const { createClient } = await import('@supabase/supabase-js')
const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const { data, error } = await sb.from('clinicas').select('id').limit(1)
console.log(data, error)
```
Expected: `data: []` (tabla vacía), `error: null`.

---

## Módulo 2: Service Layer

**Abstracción entre componentes y Supabase. Sin esto los componentes se acoplan a la DB.**

**Files:**
- Create: `frontend/src/lib/services/clinicas.ts`
- Create: `frontend/src/lib/services/citas.ts`
- Create: `frontend/src/lib/services/mascotas.ts`
- Create: `frontend/src/lib/services/slots.ts`
- Create: `frontend/src/lib/services/index.ts`

- [ ] **Step 1: Verificar estado actual — ningún servicio existe**

```bash
ls frontend/src/lib/
```
Expected: solo `supabase.ts`. No hay carpeta `services/`.

- [ ] **Step 2: Crear frontend/src/lib/services/clinicas.ts**

```typescript
import { supabase } from '../supabase'
import type { Clinica } from '../../types'

export async function getClinicas(ciudad?: string): Promise<Clinica[]> {
  let query = supabase
    .from('clinicas')
    .select('*, servicios(*)')
    .eq('activa', true)
  if (ciudad && ciudad !== 'Todas') query = query.eq('ciudad', ciudad)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data as Clinica[]
}

export async function getClinicaBySlug(slug: string): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .select('*, servicios(*)')
    .eq('slug', slug)
    .eq('activa', true)
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}

export async function createClinica(payload: {
  nombre: string
  slug: string
  descripcion?: string
  direccion?: string
  ciudad?: string
  telefono?: string
  foto_url?: string
  owner_id: string
}): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .insert(payload)
    .select('*, servicios(*)')
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}

export async function updateClinica(id: string, payload: Partial<Clinica>): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}
```

- [ ] **Step 3: Crear frontend/src/lib/services/slots.ts**

```typescript
import { supabase } from '../supabase'
import type { Slot } from '../../types'

export async function getSlotsByClinica(clinica_id: string): Promise<Slot[]> {
  const hoy = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('slots')
    .select('*')
    .eq('clinica_id', clinica_id)
    .gte('fecha', hoy)
    .order('fecha')
    .order('hora_inicio')
  if (error) throw new Error(error.message)
  return data as Slot[]
}

export async function createSlotsBulk(clinica_id: string, slots: { fecha: string; hora_inicio: string }[]): Promise<number> {
  const payload = slots.map(s => ({ clinica_id, fecha: s.fecha, hora_inicio: s.hora_inicio }))
  const { data, error } = await supabase
    .from('slots')
    .upsert(payload, { onConflict: 'clinica_id,fecha,hora_inicio' })
    .select()
  if (error) throw new Error(error.message)
  return data.length
}

export async function deleteSlot(id: string): Promise<void> {
  const { error } = await supabase.from('slots').delete().eq('id', id).eq('disponible', true)
  if (error) throw new Error(error.message)
}
```

- [ ] **Step 4: Crear frontend/src/lib/services/mascotas.ts**

```typescript
import { supabase } from '../supabase'
import type { Mascota } from '../../types'

export async function getMisMascotas(owner_id: string): Promise<Mascota[]> {
  const { data, error } = await supabase
    .from('mascotas')
    .select('*')
    .eq('owner_id', owner_id)
    .order('created_at')
  if (error) throw new Error(error.message)
  return data as Mascota[]
}

export async function createMascota(payload: {
  owner_id: string
  nombre: string
  especie: 'Perro' | 'Gato' | 'Otro'
  raza?: string
  fecha_nacimiento?: string
  notas?: string
}): Promise<Mascota> {
  const { data, error } = await supabase
    .from('mascotas')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Mascota
}

export async function updateMascota(id: string, payload: Partial<Mascota>): Promise<Mascota> {
  const { data, error } = await supabase
    .from('mascotas')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Mascota
}
```

- [ ] **Step 5: Crear frontend/src/lib/services/citas.ts**

```typescript
import { supabase } from '../supabase'
import type { Cita } from '../../types'

export async function getCitasByClinica(clinica_id: string): Promise<Cita[]> {
  const { data, error } = await supabase
    .from('citas')
    .select('*, mascotas(*, owners(*)), slots(*), servicios(*)')
    .eq('clinica_id', clinica_id)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data as Cita[]
}

export async function getCitasByOwner(owner_id: string): Promise<Cita[]> {
  const { data: mascotas } = await supabase
    .from('mascotas')
    .select('id')
    .eq('owner_id', owner_id)
  if (!mascotas?.length) return []
  const ids = mascotas.map(m => m.id)
  const { data, error } = await supabase
    .from('citas')
    .select('*, mascotas(*), slots(*), servicios(*), clinicas(nombre, slug)')
    .in('mascota_id', ids)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data as Cita[]
}

export async function createCita(payload: {
  mascota_id: string
  slot_id: string
  servicio_id: string
  clinica_id: string
  notas_cliente?: string
}): Promise<Cita> {
  // Verificar disponibilidad primero
  const { data: slot } = await supabase
    .from('slots')
    .select('disponible')
    .eq('id', payload.slot_id)
    .single()
  if (!slot?.disponible) throw new Error('El horario ya no está disponible')

  const { data, error } = await supabase
    .from('citas')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)

  // Marcar slot como ocupado
  await supabase.from('slots').update({ disponible: false }).eq('id', payload.slot_id)
  return data as Cita
}

export async function updateEstadoCita(
  id: string,
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada',
  slot_id?: string
): Promise<Cita> {
  const { data, error } = await supabase
    .from('citas')
    .update({ estado })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)

  // Si se cancela, liberar el slot
  if (estado === 'cancelada' && slot_id) {
    await supabase.from('slots').update({ disponible: true }).eq('id', slot_id)
  }
  return data as Cita
}
```

- [ ] **Step 6: Crear frontend/src/lib/services/servicios.ts**

```typescript
import { supabase } from '../supabase'
import type { Servicio } from '../../types'

export async function getServiciosByClinica(clinica_id: string): Promise<Servicio[]> {
  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .eq('clinica_id', clinica_id)
    .order('nombre')
  if (error) throw new Error(error.message)
  return data as Servicio[]
}

export async function createServicio(payload: {
  clinica_id: string
  nombre: string
  duracion_min: number
  precio: number
  activo?: boolean
}): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicios')
    .insert({ ...payload, activo: payload.activo ?? true })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Servicio
}

export async function updateServicio(id: string, payload: Partial<Servicio>): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicios')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Servicio
}

export async function deleteServicio(id: string): Promise<void> {
  const { error } = await supabase.from('servicios').update({ activo: false }).eq('id', id)
  if (error) throw new Error(error.message)
}
```

- [ ] **Step 7: Crear frontend/src/lib/services/index.ts**

```typescript
export * from './clinicas'
export * from './slots'
export * from './mascotas'
export * from './citas'
export * from './servicios'
```

- [ ] **Step 8: Verificar que TypeScript compila**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

---

## Módulo 3: Auth Context + Login Real

**Files:**
- Create: `frontend/src/contexts/AuthContext.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/pages/Login.tsx`

- [ ] **Step 1: Verificar estado actual de Login.tsx**

Abrir `frontend/src/pages/Login.tsx`. Confirmar que `handleSubmit` hace `setTimeout` (mock), no llama a Supabase.

- [ ] **Step 2: Crear frontend/src/contexts/AuthContext.tsx**

```tsx
import { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  session: Session | null
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  }

  async function signUp(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw new Error(error.message)
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
  }

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
```

- [ ] **Step 3: Envolver App.tsx con AuthProvider**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Home } from './pages/Home'
import { ClinicaPage } from './pages/ClinicaPage'
import { Reservar } from './pages/Reservar'
import { Dashboard } from './pages/Dashboard'
import { MisMascotas } from './pages/MisMascotas'
import { Login } from './pages/Login'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c/:slug" element={<ClinicaPage />} />
          <Route path="/c/:slug/reservar" element={<Reservar />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mis-mascotas" element={<MisMascotas />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

- [ ] **Step 4: Actualizar Login.tsx con auth real**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button, Input, Card } from '../components/ui'

type Modo = 'dueno' | 'clinica'

export function Login() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [modo, setModo] = useState<Modo>('dueno')
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!email.includes('@')) errs.email = 'Email no válido'
    if (password.length < 6) errs.password = 'Mínimo 6 caracteres'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await signUp(email, password)
        setError('Revisa tu email para confirmar tu cuenta.')
      } else {
        await signIn(email, password)
        navigate(modo === 'clinica' ? '/dashboard' : '/')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <button className="flex items-center justify-center gap-2 mx-auto mb-2" onClick={() => navigate('/')}>
            <span className="text-3xl">🐾</span>
            <span className="text-2xl font-bold text-primary">VetBook</span>
          </button>
          <p className="text-sm text-text-secondary">Reservas online para tu veterinario</p>
        </div>

        <Card className="p-6">
          <div className="flex gap-1 bg-background rounded-btn p-1 mb-6 border border-border">
            {(['dueno', 'clinica'] as Modo[]).map(m => (
              <button
                key={m}
                onClick={() => setModo(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-[6px] transition-colors ${modo === m ? 'bg-white text-text-primary shadow-sm border border-border' : 'text-text-secondary hover:text-text-primary'}`}
              >
                {m === 'dueno' ? '🐾 Dueño' : '🏥 Clínica'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })) }}
              error={fieldErrors.email}
              autoComplete="email"
            />
            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })) }}
              error={fieldErrors.password}
              autoComplete="current-password"
            />

            {error && (
              <p className={`text-xs px-3 py-2 rounded-btn ${error.includes('email') ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-600'}`}>
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {isRegister ? 'Crear cuenta' : modo === 'dueno' ? 'Entrar' : 'Acceder al panel'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-border text-center">
            <button
              className="text-xs text-text-secondary hover:text-primary"
              onClick={() => setIsRegister(!isRegister)}
            >
              {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate gratis'}
            </button>
          </div>
        </Card>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={() => navigate('/dashboard')} className="text-xs text-text-secondary hover:text-primary py-2 px-3 rounded-btn border border-border bg-white hover:border-primary transition-colors">Dashboard →</button>
          <button onClick={() => navigate('/')} className="text-xs text-text-secondary hover:text-primary py-2 px-3 rounded-btn border border-border bg-white hover:border-primary transition-colors">Home →</button>
          <button onClick={() => navigate('/mis-mascotas')} className="text-xs text-text-secondary hover:text-primary py-2 px-3 rounded-btn border border-border bg-white hover:border-primary transition-colors">Mascotas →</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Verificar — TypeScript limpio**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

- [ ] **Step 6: Test manual en browser**

1. Ir a `localhost:5173/login`
2. Intentar login con email inválido → ver error de validación inline
3. Intentar login con email@test.com / 123456 → ver error de Supabase "Invalid credentials"
4. Registrar cuenta nueva con email real → ver mensaje "Revisa tu email"

---

## Módulo 4: Home + ClinicaPage con datos reales

**Files:**
- Modify: `frontend/src/pages/Home.tsx`
- Modify: `frontend/src/pages/ClinicaPage.tsx`

- [ ] **Step 1: Verificar estado actual**

Abrir Home.tsx. Confirmar que importa `mockClinics` de `data/mock`.

- [ ] **Step 2: Actualizar Home.tsx para usar datos reales**

Cambiar las primeras líneas de Home.tsx:

```tsx
import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClinicas } from '../lib/services'
import { ClinicaCard } from '../components/ClinicaCard'
import { Button, LoadingSpinner } from '../components/ui'
import type { Clinica } from '../types'

const CIUDADES = ['Todas', 'Palma', 'Inca', 'Manacor', 'Alcúdia', 'Sóller']

export function Home() {
  const navigate = useNavigate()
  const [ciudad, setCiudad] = useState('Todas')
  const [busqueda, setBusqueda] = useState('')
  const [clinicas, setClinicas] = useState<Clinica[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getClinicas()
      .then(setClinicas)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const clinicasFiltradas = useMemo(() => {
    return clinicas.filter(c => {
      const matchCiudad = ciudad === 'Todas' || c.ciudad === ciudad
      const matchBusqueda = !busqueda || c.nombre.toLowerCase().includes(busqueda.toLowerCase())
      return matchCiudad && matchBusqueda
    })
  }, [ciudad, busqueda, clinicas])
```

El resto del JSX de Home.tsx queda igual, salvo reemplazar `clinicasFiltradas.length === 0` con:

```tsx
{loading ? (
  <LoadingSpinner size="lg" className="py-20" />
) : error ? (
  <div className="text-center py-16">
    <p className="text-red-500 text-sm">{error}</p>
    <button className="mt-3 text-sm text-primary hover:underline" onClick={() => window.location.reload()}>Reintentar</button>
  </div>
) : clinicasFiltradas.length === 0 ? (
  <div className="text-center py-16">
    <span className="text-4xl mb-4 block">🔍</span>
    <p className="text-text-secondary">No encontramos clínicas con esos criterios.</p>
    <button className="mt-4 text-sm text-primary hover:underline" onClick={() => { setCiudad('Todas'); setBusqueda('') }}>Ver todas las clínicas</button>
  </div>
) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {clinicasFiltradas.map(c => <ClinicaCard key={c.id} clinica={c} />)}
  </div>
)}
```

- [ ] **Step 3: Actualizar ClinicaPage.tsx para usar datos reales**

Cambiar el inicio de ClinicaPage.tsx:

```tsx
import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getClinicaBySlug, getSlotsByClinica } from '../lib/services'
import { Button, Card, LoadingSpinner } from '../components/ui'
import type { Clinica, Slot } from '../types'

export function ClinicaPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [clinica, setClinica] = useState<Clinica | null>(null)
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedServicio, setSelectedServicio] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    Promise.all([getClinicaBySlug(slug), getSlotsByClinica('')])
      .then(async ([c]) => {
        setClinica(c)
        const s = await getSlotsByClinica(c.id)
        setSlots(s)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  const diasConSlots = useMemo(() => {
    const disponibles = slots.filter(s => s.disponible)
    const byDate: Record<string, Slot[]> = {}
    disponibles.forEach(s => {
      if (!byDate[s.fecha]) byDate[s.fecha] = []
      byDate[s.fecha].push(s)
    })
    return Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).slice(0, 5)
  }, [slots])

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  if (error || !clinica) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">🐾</p>
          <p className="text-text-secondary mb-4">{error || 'Clínica no encontrada'}</p>
          <Button onClick={() => navigate('/')}>Volver al inicio</Button>
        </div>
      </div>
    )
  }
```

El resto del JSX de ClinicaPage.tsx no cambia.

- [ ] **Step 4: Verificar TypeScript**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

- [ ] **Step 5: Test manual — insertar clínica de prueba en Supabase**

En Supabase SQL Editor:
```sql
INSERT INTO clinicas (nombre, slug, descripcion, direccion, ciudad, telefono, foto_url, activa)
VALUES (
  'Clínica Demo VetBook',
  'demo-vet',
  'Clínica de prueba para desarrollo',
  'Carrer de Proves, 1, Palma',
  'Palma',
  '+34 600 000 000',
  'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800',
  true
);
```

Ir a `localhost:5173` → ver la clínica "Clínica Demo VetBook" en el grid.
Ir a `localhost:5173/c/demo-vet` → ver el perfil de la clínica.

---

## Módulo 5: Dashboard con datos reales + CRUD slots

**Files:**
- Modify: `frontend/src/pages/Dashboard.tsx`
- Create: `frontend/src/components/SlotCreatorModal.tsx`

- [ ] **Step 1: Verificar estado actual de Dashboard.tsx**

Abrir Dashboard.tsx. Confirmar que usa `mockClinics`, `mockCitas`, `mockSlots`.

- [ ] **Step 2: Crear SlotCreatorModal.tsx**

```tsx
import { useState } from 'react'
import { Button, Modal } from './ui'
import { createSlotsBulk } from '../lib/services'

interface SlotCreatorModalProps {
  open: boolean
  clinica_id: string
  onClose: () => void
  onCreated: (count: number) => void
}

const HORAS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30', '17:00', '17:30', '18:00']

function nextNDays(n: number): string[] {
  const days: string[] = []
  for (let i = 0; i < n; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    if (d.getDay() !== 0) days.push(d.toISOString().split('T')[0]) // skip Sunday
  }
  return days
}

export function SlotCreatorModal({ open, clinica_id, onClose, onCreated }: SlotCreatorModalProps) {
  const dias = nextNDays(14)
  const [selectedDias, setSelectedDias] = useState<Set<string>>(new Set())
  const [selectedHoras, setSelectedHoras] = useState<Set<string>>(new Set(['09:00', '10:00', '11:00', '16:00', '17:00']))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function toggleDia(d: string) {
    setSelectedDias(prev => { const s = new Set(prev); s.has(d) ? s.delete(d) : s.add(d); return s })
  }

  function toggleHora(h: string) {
    setSelectedHoras(prev => { const s = new Set(prev); s.has(h) ? s.delete(h) : s.add(h); return s })
  }

  async function handleCreate() {
    if (!selectedDias.size || !selectedHoras.size) return
    setLoading(true)
    setError('')
    try {
      const slots: { fecha: string; hora_inicio: string }[] = []
      selectedDias.forEach(fecha => selectedHoras.forEach(hora_inicio => slots.push({ fecha, hora_inicio })))
      const count = await createSlotsBulk(clinica_id, slots)
      onCreated(count)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  function formatDia(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  return (
    <Modal open={open} title="Agregar disponibilidad" onClose={onClose} onConfirm={handleCreate} confirmLabel={`Crear ${selectedDias.size * selectedHoras.size} slots`} loading={loading}>
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Días (próximas 2 semanas)</p>
          <div className="flex flex-wrap gap-2">
            {dias.map(d => (
              <button key={d} onClick={() => toggleDia(d)} className={`px-2 py-1 text-xs rounded-btn border transition-colors ${selectedDias.has(d) ? 'bg-primary text-white border-primary' : 'border-border hover:border-primary'}`}>
                {formatDia(d)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Horarios</p>
          <div className="flex flex-wrap gap-2">
            {HORAS.map(h => (
              <button key={h} onClick={() => toggleHora(h)} className={`px-3 py-1 text-xs rounded-btn border transition-colors ${selectedHoras.has(h) ? 'bg-primary text-white border-primary' : 'border-border hover:border-primary'}`}>
                {h}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    </Modal>
  )
}
```

- [ ] **Step 3: Actualizar Dashboard.tsx con datos reales**

Reemplazar el contenido completo de Dashboard.tsx:

```tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getCitasByClinica, getSlotsByClinica, updateEstadoCita } from '../lib/services'
import { getClinicas } from '../lib/services'
import { Button, Card, Badge, Avatar, Modal, EmptyState, LoadingSpinner } from '../components/ui'
import { SlotCreatorModal } from '../components/SlotCreatorModal'
import type { Cita, Clinica, Slot } from '../types'

type Tab = 'hoy' | 'semana' | 'slots' | 'servicios'

export function Dashboard() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [clinica, setClinica] = useState<Clinica | null>(null)
  const [citas, setCitas] = useState<Cita[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('hoy')
  const [citaAccion, setCitaAccion] = useState<{ cita: Cita; accion: 'confirmar' | 'cancelar' } | null>(null)
  const [slotModal, setSlotModal] = useState(false)
  const [linkCopiado, setLinkCopiado] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    loadDashboard()
  }, [user])

  async function loadDashboard() {
    setLoading(true)
    try {
      const clinicas = await getClinicas()
      const miClinica = clinicas[0] // TODO: filter by owner_id when auth is real
      if (!miClinica) { setLoading(false); return }
      setClinica(miClinica)
      const [citasData, slotsData] = await Promise.all([
        getCitasByClinica(miClinica.id),
        getSlotsByClinica(miClinica.id),
      ])
      setCitas(citasData)
      setSlots(slotsData)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleCambiarEstado() {
    if (!citaAccion) return
    setActionLoading(true)
    try {
      const nuevoEstado = citaAccion.accion === 'confirmar' ? 'confirmada' as const : 'cancelada' as const
      await updateEstadoCita(citaAccion.cita.id, nuevoEstado, citaAccion.cita.slot_id)
      setCitas(prev => prev.map(c => c.id === citaAccion.cita.id ? { ...c, estado: nuevoEstado } : c))
      if (nuevoEstado === 'cancelada') {
        setSlots(prev => prev.map(s => s.id === citaAccion.cita.slot_id ? { ...s, disponible: true } : s))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setActionLoading(false)
      setCitaAccion(null)
    }
  }

  function handleCopiarLink() {
    if (!clinica) return
    navigator.clipboard.writeText(`https://vetbook.es/c/${clinica.slug}`).catch(() => {})
    setLinkCopiado(true)
    setTimeout(() => setLinkCopiado(false), 2000)
  }

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  if (!clinica) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-4xl mb-4">🏥</p>
          <p className="text-text-secondary mb-4">No tienes ninguna clínica registrada.</p>
          <Button onClick={() => navigate('/onboarding')}>Registrar mi clínica</Button>
        </div>
      </div>
    )
  }

  const hoy = new Date().toISOString().split('T')[0]
  const citasHoy = citas.filter(c => c.slot?.fecha === hoy)
  const citasDisplay = tab === 'hoy' ? citasHoy : citas

  const TabButton = ({ id, label, count }: { id: Tab; label: string; count?: number }) => (
    <button onClick={() => setTab(id)} className={`px-4 py-2 text-sm font-medium rounded-btn transition-colors whitespace-nowrap flex items-center gap-1.5 ${tab === id ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary hover:bg-border/40'}`}>
      {label}
      {count !== undefined && count > 0 && <span className={`text-xs rounded-full px-1.5 py-0.5 ${tab === id ? 'bg-white/20' : 'bg-secondary/20 text-secondary'}`}>{count}</span>}
    </button>
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-primary">VetBook</span>
            <span className="hidden sm:inline text-text-secondary text-sm ml-2">/ {clinica.nombre}</span>
          </div>
          <div className="flex items-center gap-3">
            <Avatar name={clinica.nombre} size="sm" />
            <Button variant="ghost" size="sm" onClick={() => signOut().then(() => navigate('/login'))}>Salir</Button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <Card className="p-4 bg-accent/30 border-primary/20">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-text-secondary mb-1">Tu link público</p>
              <p className="text-sm font-medium font-mono text-text-primary">vetbook.es/c/{clinica.slug}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleCopiarLink}>
              {linkCopiado ? '✓ Copiado!' : '📋 Copiar link'}
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Citas hoy', value: citasHoy.length, icon: '📅', color: 'text-primary' },
            { label: 'Pendientes', value: citas.filter(c => c.estado === 'pendiente').length, icon: '⏳', color: 'text-amber-600' },
            { label: 'Confirmadas', value: citas.filter(c => c.estado === 'confirmada').length, icon: '✅', color: 'text-green-600' },
            { label: 'Slots libres', value: slots.filter(s => s.disponible).length, icon: '🗓', color: 'text-text-primary' },
          ].map(({ label, value, icon, color }) => (
            <Card key={label} className="p-4 text-center">
              <p className="text-2xl mb-1">{icon}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-text-secondary mt-1">{label}</p>
            </Card>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          <TabButton id="hoy" label="Hoy" count={citasHoy.length} />
          <TabButton id="semana" label="Esta semana" count={citas.length} />
          <TabButton id="slots" label="Disponibilidad" />
          <TabButton id="servicios" label="Servicios" />
        </div>

        {(tab === 'hoy' || tab === 'semana') && (
          <div className="space-y-3">
            {citasDisplay.length === 0 ? (
              <EmptyState icon="📅" title="Sin citas" description={tab === 'hoy' ? 'No hay citas para hoy.' : 'No hay citas esta semana.'} />
            ) : (
              citasDisplay.map(cita => (
                <Card key={cita.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="text-center min-w-[52px] pt-0.5">
                      <p className="text-lg font-bold text-primary leading-none">{cita.slot?.hora_inicio?.slice(0, 5)}</p>
                      <p className="text-xs text-text-secondary mt-1">{cita.slot?.fecha?.slice(5).replace('-', '/')}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="font-semibold text-sm text-text-primary">{cita.mascota?.nombre}</p>
                        <span className="text-xs text-text-secondary">· {cita.mascota?.especie}</span>
                        <Badge estado={cita.estado} />
                      </div>
                      <p className="text-xs text-text-secondary mb-0.5">💊 {cita.servicio?.nombre} · {cita.servicio?.precio}€</p>
                      <p className="text-xs text-text-secondary">👤 {(cita as any).mascotas?.owners?.nombre || 'Dueño'}</p>
                      {cita.notas_cliente && <p className="text-xs italic bg-amber-50 text-amber-700 px-2 py-1 rounded mt-1.5">📝 "{cita.notas_cliente}"</p>}
                    </div>
                    {cita.estado === 'pendiente' && (
                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <Button size="sm" onClick={() => setCitaAccion({ cita, accion: 'confirmar' })}>Confirmar</Button>
                        <Button size="sm" variant="danger" onClick={() => setCitaAccion({ cita, accion: 'cancelar' })}>Cancelar</Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'slots' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-text-primary">Huecos disponibles</h3>
                <p className="text-xs text-text-secondary mt-0.5">{slots.filter(s => s.disponible).length} libres · {slots.filter(s => !s.disponible).length} ocupados</p>
              </div>
              <Button size="sm" onClick={() => setSlotModal(true)}>+ Agregar slots</Button>
            </div>
            {slots.length === 0 ? (
              <EmptyState icon="🗓" title="Sin disponibilidad" description="Agrega huecos para que los clientes puedan reservar." ctaLabel="Agregar slots" onCta={() => setSlotModal(true)} />
            ) : (
              <div className="space-y-1">
                {slots.slice(0, 20).map(slot => (
                  <div key={slot.id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                    <p className="text-sm text-text-primary"><span className="font-medium">{slot.hora_inicio?.slice(0, 5)}</span><span className="text-text-secondary ml-2">{slot.fecha}</span></p>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${slot.disponible ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                      {slot.disponible ? 'Libre' : 'Ocupado'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {tab === 'servicios' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary">Mis servicios</h3>
              <Button size="sm" onClick={() => navigate('/dashboard/servicios')}>+ Nuevo</Button>
            </div>
            {clinica.servicios?.length === 0 ? (
              <EmptyState icon="💊" title="Sin servicios" description="Agrega los servicios que ofrece tu clínica." />
            ) : (
              clinica.servicios?.map(s => (
                <div key={s.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${s.activo ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <div>
                      <p className="text-sm font-medium text-text-primary">{s.nombre}</p>
                      <p className="text-xs text-text-secondary">{s.duracion_min} min · {s.precio}€</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost">Editar</Button>
                </div>
              ))
            )}
          </Card>
        )}
      </div>

      <Modal
        open={!!citaAccion}
        title={citaAccion?.accion === 'confirmar' ? 'Confirmar cita' : 'Cancelar cita'}
        confirmLabel={citaAccion?.accion === 'confirmar' ? 'Sí, confirmar' : 'Sí, cancelar'}
        confirmVariant={citaAccion?.accion === 'confirmar' ? 'primary' : 'danger'}
        onClose={() => setCitaAccion(null)}
        onConfirm={handleCambiarEstado}
        loading={actionLoading}
      >
        {citaAccion?.accion === 'confirmar'
          ? `¿Confirmas la cita de ${citaAccion.cita.mascota?.nombre} a las ${citaAccion.cita.slot?.hora_inicio}?`
          : `¿Cancelas la cita de ${citaAccion?.cita.mascota?.nombre}? El hueco quedará libre.`}
      </Modal>

      <SlotCreatorModal
        open={slotModal}
        clinica_id={clinica.id}
        onClose={() => setSlotModal(false)}
        onCreated={(count) => { loadDashboard(); alert(`${count} slots creados correctamente.`) }}
      />
    </div>
  )
}
```

- [ ] **Step 4: Verificar TypeScript**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

---

## Módulo 6: MisMascotas con datos reales + CRUD

**Files:**
- Modify: `frontend/src/pages/MisMascotas.tsx`
- Create: `frontend/src/components/MascotaForm.tsx`

- [ ] **Step 1: Crear MascotaForm.tsx**

```tsx
import { useState } from 'react'
import { Button, Input, Modal } from './ui'
import { createMascota } from '../lib/services'

interface MascotaFormProps {
  open: boolean
  owner_id: string
  onClose: () => void
  onCreated: () => void
}

export function MascotaForm({ open, owner_id, onClose, onCreated }: MascotaFormProps) {
  const [nombre, setNombre] = useState('')
  const [especie, setEspecie] = useState<'Perro' | 'Gato' | 'Otro'>('Perro')
  const [raza, setRaza] = useState('')
  const [fecha_nacimiento, setFechaNacimiento] = useState('')
  const [notas, setNotas] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function reset() {
    setNombre(''); setRaza(''); setFechaNacimiento(''); setNotas(''); setError('')
  }

  async function handleSubmit() {
    if (!nombre.trim()) { setError('El nombre es obligatorio'); return }
    setLoading(true)
    setError('')
    try {
      await createMascota({
        owner_id,
        nombre: nombre.trim(),
        especie,
        raza: raza.trim() || undefined,
        fecha_nacimiento: fecha_nacimiento || undefined,
        notas: notas.trim() || undefined,
      })
      reset()
      onCreated()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} title="Nueva mascota" onClose={() => { reset(); onClose() }} onConfirm={handleSubmit} confirmLabel="Guardar" loading={loading}>
      <div className="space-y-4">
        <Input label="Nombre de la mascota" value={nombre} onChange={e => setNombre(e.target.value)} />
        <div>
          <p className="text-xs font-medium text-text-secondary mb-2">Especie</p>
          <div className="flex gap-2">
            {(['Perro', 'Gato', 'Otro'] as const).map(e => (
              <button key={e} onClick={() => setEspecie(e)} className={`flex-1 py-2 text-sm rounded-btn border transition-colors ${especie === e ? 'bg-primary text-white border-primary' : 'border-border hover:border-primary'}`}>
                {e === 'Perro' ? '🐶' : e === 'Gato' ? '🐱' : '🐾'} {e}
              </button>
            ))}
          </div>
        </div>
        <Input label="Raza (opcional)" value={raza} onChange={e => setRaza(e.target.value)} />
        <div className="relative">
          <input type="date" value={fecha_nacimiento} onChange={e => setFechaNacimiento(e.target.value)} className="peer w-full px-4 pt-6 pb-2 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm" />
          <label className="absolute left-4 top-2 text-xs font-medium text-text-secondary">Fecha de nacimiento</label>
        </div>
        <Input label="Notas (alergias, observaciones)" value={notas} onChange={e => setNotas(e.target.value)} />
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    </Modal>
  )
}
```

- [ ] **Step 2: Actualizar MisMascotas.tsx**

```tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getMisMascotas, getCitasByOwner } from '../lib/services'
import { Button, Card, Badge, Avatar, EmptyState, LoadingSpinner } from '../components/ui'
import { MascotaForm } from '../components/MascotaForm'
import type { Mascota, Cita } from '../types'

function calcularEdad(fecha: string): string {
  const años = new Date().getFullYear() - new Date(fecha).getFullYear()
  return años === 0 ? 'Menos de 1 año' : `${años} año${años !== 1 ? 's' : ''}`
}

function especieEmoji(especie: string): string {
  return especie === 'Perro' ? '🐶' : especie === 'Gato' ? '🐱' : '🐾'
}

export function MisMascotas() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [mascotas, setMascotas] = useState<Mascota[]>([])
  const [citas, setCitas] = useState<Cita[]>([])
  const [loading, setLoading] = useState(true)
  const [expandida, setExpandida] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    Promise.all([getMisMascotas(user.id), getCitasByOwner(user.id)])
      .then(([m, c]) => { setMascotas(m); setCitas(c) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user])

  function citasDe(mascotaId: string) {
    return citas.filter(c => c.mascota_id === mascotaId)
  }

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><LoadingSpinner size="lg" /></div>

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-text-secondary hover:text-text-primary text-sm">← Inicio</button>
            <span className="text-border">|</span>
            <span className="font-semibold text-text-primary">Mis mascotas</span>
          </div>
          {user && <Avatar name={user.email ?? 'U'} size="sm" />}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-text-primary">{mascotas.length} mascota{mascotas.length !== 1 ? 's' : ''}</h2>
          <Button size="sm" variant="secondary" onClick={() => setFormOpen(true)}>+ Agregar</Button>
        </div>

        {mascotas.length === 0 ? (
          <EmptyState icon="🐾" title="Aún no tienes mascotas" description="Agrega tu primera mascota para empezar a reservar citas." ctaLabel="Agregar mascota" onCta={() => setFormOpen(true)} />
        ) : (
          mascotas.map(mascota => {
            const citasMascota = citasDe(mascota.id)
            const isOpen = expandida === mascota.id
            return (
              <Card key={mascota.id} className="overflow-hidden">
                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={() => setExpandida(isOpen ? null : mascota.id)}>
                  <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center text-2xl flex-shrink-0">{especieEmoji(mascota.especie)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary">{mascota.nombre}</p>
                    <p className="text-sm text-text-secondary">{mascota.especie} · {mascota.raza}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{mascota.fecha_nacimiento ? calcularEdad(mascota.fecha_nacimiento) : ''}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-text-secondary">{citasMascota.length} cita{citasMascota.length !== 1 ? 's' : ''}</span>
                    <span className="text-text-secondary text-xs">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-border">
                    {mascota.notas && <div className="px-4 py-3 bg-amber-50/70 border-b border-border"><p className="text-xs text-amber-700">⚠️ {mascota.notas}</p></div>}
                    <div className="p-4">
                      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">Historial de citas</p>
                      {citasMascota.length === 0 ? (
                        <p className="text-sm text-text-secondary py-2">Sin citas registradas.</p>
                      ) : (
                        <div className="space-y-2 mb-4">
                          {citasMascota.map(cita => (
                            <div key={cita.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                              <div>
                                <p className="text-sm font-medium text-text-primary">{cita.servicio?.nombre}</p>
                                <p className="text-xs text-text-secondary">{cita.slot?.fecha} · {cita.slot?.hora_inicio}</p>
                              </div>
                              <Badge estado={cita.estado} />
                            </div>
                          ))}
                        </div>
                      )}
                      <Button className="w-full" variant="secondary" size="sm" onClick={() => navigate('/')}>Reservar nueva cita</Button>
                    </div>
                  </div>
                )}
              </Card>
            )
          })
        )}
      </div>

      {user && (
        <MascotaForm
          open={formOpen}
          owner_id={user.id}
          onClose={() => setFormOpen(false)}
          onCreated={() => getMisMascotas(user.id).then(setMascotas)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 3: Verificar TypeScript**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

---

## Módulo 7: Reservar con datos reales

**Files:**
- Modify: `frontend/src/pages/Reservar.tsx`

- [ ] **Step 1: Actualizar Reservar.tsx**

Cambiar los imports y el estado inicial:

```tsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getClinicaBySlug, getSlotsByClinica, getMisMascotas, createCita } from '../lib/services'
import { Button, Card, Input, LoadingSpinner } from '../components/ui'
import type { Clinica, Servicio, Slot, Mascota } from '../types'

// ... mantener formatFechaLarga y groupSlotsByDate iguales ...

export function Reservar() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [clinica, setClinica] = useState<Clinica | null>(null)
  const [slotsDeClinica, setSlotsDeClinica] = useState<Slot[]>([])
  const [misMascotas, setMisMascotas] = useState<Mascota[]>([])
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState<Step>(1)
  const [reservaLoading, setReservaLoading] = useState(false)
  const [reservaError, setReservaError] = useState('')
  const [reserva, setReserva] = useState<ReservaState>({
    servicio: null, slot: null, mascota: null, notas: '',
  })

  useEffect(() => {
    if (!slug) return
    Promise.all([
      getClinicaBySlug(slug),
      user ? getMisMascotas(user.id) : Promise.resolve([]),
    ])
      .then(async ([c, mascotas]) => {
        setClinica(c)
        setMisMascotas(mascotas)
        if (mascotas.length) setReserva(prev => ({ ...prev, mascota: mascotas[0] }))
        const slots = await getSlotsByClinica(c.id)
        setSlotsDeClinica(slots)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [slug, user])

  async function handleConfirmar() {
    if (!reserva.servicio || !reserva.slot || !reserva.mascota || !clinica) return
    setReservaLoading(true)
    setReservaError('')
    try {
      await createCita({
        mascota_id: reserva.mascota.id,
        slot_id: reserva.slot.id,
        servicio_id: reserva.servicio.id,
        clinica_id: clinica.id,
        notas_cliente: reserva.notas || undefined,
      })
      setStep('confirmado')
    } catch (e) {
      setReservaError(e instanceof Error ? e.message : 'Error al reservar')
    } finally {
      setReservaLoading(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><LoadingSpinner size="lg" /></div>
  if (!clinica) return null

  const diasSlots = groupSlotsByDate(slotsDeClinica)
```

El resto del JSX se mantiene igual, con estos cambios:
- En paso 3, mostrar `misMascotas` en vez de `mockMascotas`
- Agregar `{reservaError && <p className="text-xs text-red-500 mt-2">{reservaError}</p>}` antes del botón de confirmar
- Cambiar `loading={loading}` del botón confirmar a `loading={reservaLoading}`

- [ ] **Step 2: Verificar TypeScript**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

---

## Módulo 8: Onboarding clínica nueva

**Files:**
- Create: `frontend/src/pages/Onboarding.tsx`
- Modify: `frontend/src/App.tsx`

- [ ] **Step 1: Crear Onboarding.tsx**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { createClinica } from '../lib/services'
import { Button, Input, Card } from '../components/ui'

export function Onboarding() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [nombre, setNombre] = useState('')
  const [slug, setSlug] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [direccion, setDireccion] = useState('')
  const [telefono, setTelefono] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugError, setSlugError] = useState('')

  function handleNombreChange(value: string) {
    setNombre(value)
    // Auto-generar slug desde el nombre
    const autoSlug = value
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '') // quitar acentos
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
    setSlug(autoSlug)
  }

  function validateSlug(value: string) {
    if (!/^[a-z0-9-]+$/.test(value)) {
      setSlugError('Solo letras minúsculas, números y guiones')
    } else {
      setSlugError('')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nombre || !slug || !ciudad) { setError('Nombre, slug y ciudad son obligatorios'); return }
    if (slugError) return
    if (!user) { navigate('/login'); return }
    setLoading(true)
    setError('')
    try {
      await createClinica({
        nombre,
        slug,
        ciudad,
        direccion: direccion || undefined,
        telefono: telefono || undefined,
        descripcion: descripcion || undefined,
        owner_id: user.id,
      })
      navigate('/dashboard')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al crear la clínica')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <span className="text-3xl">🏥</span>
          <h1 className="text-2xl font-bold text-text-primary mt-2 mb-1">Registra tu clínica</h1>
          <p className="text-sm text-text-secondary">En 2 minutos tu clínica estará en VetBook</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nombre de la clínica" value={nombre} onChange={e => handleNombreChange(e.target.value)} />

            <div className="relative">
              <input
                value={slug}
                onChange={e => { setSlug(e.target.value); validateSlug(e.target.value) }}
                className={`peer w-full px-4 pt-6 pb-2 rounded-btn border ${slugError ? 'border-red-400' : 'border-border'} bg-white text-text-primary placeholder-transparent focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm`}
                placeholder="slug"
              />
              <label className="absolute left-4 top-2 text-xs font-medium text-text-secondary">
                URL de reservas (slug)
              </label>
              {slugError && <p className="mt-1 text-xs text-red-500">{slugError}</p>}
              <p className="text-xs text-text-secondary mt-1">vetbook.es/c/<strong>{slug || 'tu-clinica'}</strong></p>
            </div>

            <div className="relative">
              <select
                value={ciudad}
                onChange={e => setCiudad(e.target.value)}
                className="peer w-full px-4 pt-6 pb-2 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
              >
                <option value="">Selecciona ciudad</option>
                {['Palma', 'Inca', 'Manacor', 'Alcúdia', 'Sóller', 'Felanitx', 'Llucmajor'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <label className="absolute left-4 top-2 text-xs font-medium text-text-secondary">Ciudad</label>
            </div>

            <Input label="Dirección" value={direccion} onChange={e => setDireccion(e.target.value)} />
            <Input label="Teléfono de contacto" value={telefono} onChange={e => setTelefono(e.target.value)} type="tel" />
            <div className="relative">
              <textarea
                value={descripcion}
                onChange={e => setDescripcion(e.target.value)}
                rows={3}
                placeholder="Describe brevemente tu clínica..."
                className="w-full px-4 py-3 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-btn">{error}</p>}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Crear mi clínica →
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Agregar ruta /onboarding en App.tsx**

```tsx
import { Onboarding } from './pages/Onboarding'
// ... dentro de <Routes>:
<Route path="/onboarding" element={<Onboarding />} />
```

- [ ] **Step 3: Verificar TypeScript**

```bash
cd frontend && npx tsc --noEmit
```
Expected: sin errores.

---

## Módulo 9: Cron de notificaciones WhatsApp (Backend)

**Files:**
- Modify: `backend/main.py`
- Create: `backend/scheduler.py`

- [ ] **Step 1: Agregar APScheduler a requirements.txt**

```
apscheduler==3.10.4
```

- [ ] **Step 2: Crear backend/scheduler.py**

```python
import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
import httpx

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def job_recordatorios():
    """Se ejecuta diariamente a las 10:00. Llama al endpoint de recordatorios."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post("http://localhost:8000/notificaciones/recordatorio", timeout=30)
            data = resp.json()
            logger.info(f"Recordatorios enviados: {data.get('enviados', 0)} para {data.get('fecha')}")
    except Exception as e:
        logger.error(f"Error en job_recordatorios: {e}")


def start_scheduler():
    scheduler.add_job(
        job_recordatorios,
        trigger=CronTrigger(hour=10, minute=0),
        id="recordatorios_diarios",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("Scheduler iniciado — recordatorios cada día a las 10:00")
```

- [ ] **Step 3: Actualizar main.py para arrancar el scheduler**

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import clinicas, citas, mascotas, notificaciones
from scheduler import start_scheduler

@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield

app = FastAPI(title="VetBook API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://vetbook.es"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(clinicas.router, prefix="/clinicas", tags=["clinicas"])
app.include_router(citas.router, prefix="/citas", tags=["citas"])
app.include_router(mascotas.router, prefix="/mascotas", tags=["mascotas"])
app.include_router(notificaciones.router, prefix="/notificaciones", tags=["notificaciones"])

@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0"}
```

- [ ] **Step 4: Verificar que el backend arranca con scheduler**

```bash
cd backend
pip install apscheduler
uvicorn main:app --reload --port 8000
```
Expected: logs dicen "Scheduler iniciado — recordatorios cada día a las 10:00". No hay errores.

- [ ] **Step 5: Test manual del endpoint de recordatorios**

```bash
curl -X POST http://localhost:8000/notificaciones/recordatorio
```
Expected (sin Twilio configurado):
```json
{"enviados": 0, "fecha": "2026-06-09"}
```

---

## Checklist final — qué falta después de este plan

- [ ] Configurar Twilio WABA en producción (requiere aprobación de Meta)
- [ ] Conectar foto_url de clínicas a Supabase Storage
- [ ] CRUD completo de servicios con UI (editar/eliminar)
- [ ] Filtro de slots por clinica en Dashboard cuando hay múltiples clínicas

## Progress tracking (actualizar en cada módulo completado)

- [ ] Módulo 1: Supabase Setup
- [ ] Módulo 2: Service Layer
- [ ] Módulo 3: Auth Context + Login Real
- [ ] Módulo 4: Home + ClinicaPage con datos reales
- [ ] Módulo 5: Dashboard con datos reales + CRUD slots
- [ ] Módulo 6: MisMascotas con datos reales + CRUD
- [ ] Módulo 7: Reservar con datos reales
- [ ] Módulo 8: Onboarding clínica nueva
- [ ] Módulo 9: Cron notificaciones WhatsApp
