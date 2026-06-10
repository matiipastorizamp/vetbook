# Rediseño Visual VetBook Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rediseño visual completo de VetBook — estilo "Calendly Clean" (profesional, blanco puro, verde como acento) sin tocar ninguna lógica ni flujos.

**Architecture:** Cambio de tokens de diseño en tailwind.config.js + index.css, actualización de componentes UI base, nuevo componente BottomNav, y reescritura visual de cada página. Cero cambios en handlers, state, routing ni servicios.

**Tech Stack:** React 18 + TypeScript + TailwindCSS v3 + Vite

---

## Archivos a modificar / crear

| Archivo | Acción |
|---|---|
| `frontend/tailwind.config.js` | Actualizar tokens de color y radios |
| `frontend/src/index.css` | Cambiar body background a blanco |
| `frontend/src/components/ui/Card.tsx` | rounded-2xl + surface color |
| `frontend/src/components/ui/Input.tsx` | focus ring verde, border gris |
| `frontend/src/components/ui/Modal.tsx` | rounded-2xl |
| `frontend/src/components/ui/EmptyState.tsx` | sin emoji, icono SVG |
| `frontend/src/components/ui/BottomNav.tsx` | NUEVO componente |
| `frontend/src/components/ui/index.ts` | Exportar BottomNav |
| `frontend/src/pages/Login.tsx` | Rediseño visual completo |
| `frontend/src/pages/Dashboard.tsx` | Rediseño visual completo |
| `frontend/src/pages/MisMascotas.tsx` | Rediseño visual completo |
| `frontend/src/pages/Configuracion.tsx` | Rediseño visual completo |
| `frontend/src/pages/ClinicaPage.tsx` | Pulido visual |

---

## Task 1: Design tokens

**Files:**
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/index.css`

- [ ] **Step 1: Actualizar tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1D9E75',
        secondary: '#F0997B',
        background: '#FFFFFF',
        surface: '#F9FAFB',
        'text-primary': '#111827',
        'text-secondary': '#6B7280',
        accent: '#ECFDF5',
        border: '#E5E7EB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn: '8px',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 2: Actualizar index.css**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  background-color: #FFFFFF;
  color: #111827;
  font-family: 'Inter', system-ui, sans-serif;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

#root {
  min-height: 100vh;
}
```

- [ ] **Step 3: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 2: Componentes UI base

**Files:**
- Modify: `frontend/src/components/ui/Card.tsx`
- Modify: `frontend/src/components/ui/Input.tsx`
- Modify: `frontend/src/components/ui/Modal.tsx`

- [ ] **Step 1: Actualizar Card.tsx**

```tsx
interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

export function Card({ children, className = '', hover, onClick }: CardProps) {
  return (
    <div
      className={`bg-white rounded-card border border-border shadow-sm ${hover ? 'hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Actualizar Input.tsx**

```tsx
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const inputId = id || label.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="relative">
      <input
        id={inputId}
        className={`peer w-full px-4 pt-6 pb-2 rounded-btn border ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-border focus:border-primary focus:ring-primary/20'} bg-white text-text-primary placeholder-transparent focus:outline-none focus:ring-2 transition-colors text-sm ${className}`}
        placeholder={label}
        {...props}
      />
      <label
        htmlFor={inputId}
        className="absolute left-4 top-2 text-xs font-medium text-text-secondary peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-text-secondary peer-focus:top-2 peer-focus:text-xs peer-focus:text-primary transition-all pointer-events-none"
      >
        {label}
      </label>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
```

- [ ] **Step 3: Actualizar Modal.tsx**

```tsx
import { useEffect } from 'react'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  title: string
  children: React.ReactNode
  onConfirm?: () => void
  onClose: () => void
  confirmLabel?: string
  confirmVariant?: 'primary' | 'danger'
  loading?: boolean
}

export function Modal({ open, title, children, onConfirm, onClose, confirmLabel = 'Confirmar', confirmVariant = 'primary', loading }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 z-10">
        <h2 className="text-base font-semibold text-text-primary mb-4">{title}</h2>
        <div className="text-sm text-text-secondary mb-6">{children}</div>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          {onConfirm && (
            <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
              {confirmLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 3: BottomNav component

**Files:**
- Create: `frontend/src/components/ui/BottomNav.tsx`
- Modify: `frontend/src/components/ui/index.ts`

- [ ] **Step 1: Crear BottomNav.tsx**

```tsx
import { useNavigate } from 'react-router-dom'

export type BottomNavTab = 'panel' | 'config' | 'mascotas' | 'explorar'

interface BottomNavProps {
  active: BottomNavTab
}

const CLINIC_ITEMS: { id: BottomNavTab; label: string; path: string; icon: React.ReactNode }[] = [
  {
    id: 'panel',
    label: 'Panel',
    path: '/dashboard',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    id: 'config',
    label: 'Config',
    path: '/configuracion',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

const DUENO_ITEMS: { id: BottomNavTab; label: string; path: string; icon: React.ReactNode }[] = [
  {
    id: 'explorar',
    label: 'Explorar',
    path: '/',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  {
    id: 'mascotas',
    label: 'Mascotas',
    path: '/mis-mascotas',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
]

export function BottomNav({ active }: BottomNavProps) {
  const navigate = useNavigate()
  const isClinic = active === 'panel' || active === 'config'
  const items = isClinic ? CLINIC_ITEMS : DUENO_ITEMS

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-border">
      <div className="flex items-center max-w-2xl mx-auto">
        {items.map(item => {
          const isActive = item.id === active
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {item.icon}
              <span className={`text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
```

- [ ] **Step 2: Exportar en index.ts**

Reemplazar contenido completo de `frontend/src/components/ui/index.ts`:

```ts
export { Button } from './Button'
export { Card } from './Card'
export { Badge } from './Badge'
export { Input } from './Input'
export { Modal } from './Modal'
export { Avatar } from './Avatar'
export { LoadingSpinner } from './LoadingSpinner'
export { EmptyState } from './EmptyState'
export { BottomNav } from './BottomNav'
export type { BottomNavTab } from './BottomNav'
```

- [ ] **Step 3: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 4: Login page

**Files:**
- Modify: `frontend/src/pages/Login.tsx`

- [ ] **Step 1: Reemplazar Login.tsx completo**

Misma lógica, visual renovado:

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button, Input } from '../components/ui'

type Modo = 'dueno' | 'clinica'

export function Login() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [modo, setModo] = useState<Modo>('dueno')
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('demo@vetbook.es')
  const [password, setPassword] = useState('demo1234')
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const DEMO_MODE = true

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!email.includes('@')) errs.email = 'Email no válido'
    if (password.length < 6) errs.password = 'Mínimo 6 caracteres'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (DEMO_MODE) {
      setLoading(true)
      await new Promise(r => setTimeout(r, 600))
      navigate(modo === 'clinica' ? '/dashboard' : '/mis-mascotas')
      return
    }
    if (!validate()) return
    setServerError('')
    setLoading(true)
    try {
      if (isRegister) {
        await signUp(email, password)
        setServerError('✉️ Revisa tu email para confirmar tu cuenta.')
      } else {
        await signIn(email, password)
        navigate(modo === 'clinica' ? '/dashboard' : '/mis-mascotas')
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <button
            className="inline-flex items-center gap-2 mb-3"
            onClick={() => navigate('/')}
          >
            <span className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white text-lg">🐾</span>
            <span className="text-2xl font-bold text-gray-900 tracking-tight">VetBook</span>
          </button>
          <p className="text-sm text-gray-500">Reservas online para tu veterinario</p>
        </div>

        {/* Banner demo */}
        <div className="mb-5 px-4 py-3 rounded-xl bg-green-50 border border-green-100 text-center">
          <p className="text-xs font-semibold text-green-800">Modo demo — credenciales pre-rellenas</p>
          <p className="text-xs text-green-600 mt-0.5">Selecciona Dueño o Clínica y pulsa Entrar</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">

          {/* Modo toggle */}
          <div className="flex border border-gray-200 rounded-lg p-1 mb-6">
            {(['dueno', 'clinica'] as Modo[]).map(m => (
              <button
                key={m}
                onClick={() => setModo(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  modo === m
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'dueno' ? 'Dueño' : 'Clínica'}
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

            {serverError && (
              <p className={`text-xs px-3 py-2 rounded-lg ${
                serverError.startsWith('✉️')
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-red-50 text-red-600'
              }`}>
                {serverError}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {isRegister ? 'Crear cuenta' : modo === 'dueno' ? 'Entrar' : 'Acceder al panel'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <button
              className="text-xs text-gray-400 hover:text-primary transition-colors"
              onClick={() => { setIsRegister(!isRegister); setServerError('') }}
            >
              {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate gratis'}
            </button>
          </div>
        </div>

        {/* Demo shortcuts */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Home', path: '/' },
            { label: 'Mascotas', path: '/mis-mascotas' },
          ].map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="text-xs text-gray-400 hover:text-primary py-2 px-3 rounded-lg border border-gray-100 bg-white hover:border-primary transition-colors"
            >
              {item.label} →
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 5: Dashboard page

**Files:**
- Modify: `frontend/src/pages/Dashboard.tsx`

- [ ] **Step 1: Reemplazar Dashboard.tsx completo**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockClinics, mockCitas } from '../data/mock'
import { Badge, Modal, EmptyState, BottomNav } from '../components/ui'
import type { Cita } from '../types'

const MOCK_CLINICA = mockClinics[0]
const LINK_RESERVA = `vetbook.es/c/${MOCK_CLINICA.slug}`
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function fmt(d: Date) {
  return d.toISOString().split('T')[0]
}

function getWeekDays(): Date[] {
  const today = new Date()
  const days: Date[] = []
  for (let i = -1; i <= 5; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    days.push(d)
  }
  return days
}

const ESTADO_BAR: Record<string, string> = {
  confirmada: 'bg-primary',
  pendiente: 'bg-amber-400',
  cancelada: 'bg-gray-300',
  completada: 'bg-gray-300',
}

export function Dashboard() {
  const navigate = useNavigate()
  const today = new Date()
  const todayStr = fmt(today)

  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [citas, setCitas] = useState<Cita[]>(mockCitas)
  const [citaAccion, setCitaAccion] = useState<{ cita: Cita; accion: 'confirmar' | 'cancelar' } | null>(null)
  const [linkCopiado, setLinkCopiado] = useState(false)

  const weekDays = getWeekDays()

  function handleCopiarLink() {
    navigator.clipboard.writeText(`https://${LINK_RESERVA}`).catch(() => {})
    setLinkCopiado(true)
    setTimeout(() => setLinkCopiado(false), 2000)
  }

  function handleCambiarEstado() {
    if (!citaAccion) return
    setCitas(prev =>
      prev.map(c =>
        c.id === citaAccion.cita.id
          ? { ...c, estado: citaAccion.accion === 'confirmar' ? 'confirmada' : 'cancelada' }
          : c
      )
    )
    setCitaAccion(null)
  }

  const citasDelDia = citas.filter(c => c.slot?.fecha === selectedDate)
  const citasHoy = citas.filter(c => c.slot?.fecha === todayStr)
  const pendientes = citas.filter(c => c.estado === 'pendiente').length
  const confirmadas = citas.filter(c => c.estado === 'confirmada').length

  const proxCita = citas.find(
    c => c.slot?.fecha && c.slot.fecha >= todayStr && (c.estado === 'pendiente' || c.estado === 'confirmada')
  )

  const nombreCorto = MOCK_CLINICA.nombre.split(' ').slice(-2).join(' ')

  return (
    <div className="min-h-screen bg-white overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs">🐾</div>
            <div>
              <p className="text-[10px] text-gray-400 leading-none font-medium">Panel</p>
              <p className="font-bold text-gray-900 text-sm leading-tight">{MOCK_CLINICA.nombre}</p>
            </div>
          </div>
          <button
            onClick={handleCopiarLink}
            className="text-xs font-medium text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-primary hover:text-primary transition-colors"
          >
            {linkCopiado ? '✓ Copiado' : 'Copiar link'}
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">

        {/* Greeting */}
        <div>
          <p className="text-2xl font-bold text-gray-900 tracking-tight">
            Hola, {nombreCorto}
          </p>
          <p className="text-sm text-gray-400 mt-0.5 capitalize">
            {today.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 border-l-[3px] border-l-primary">
            <p className="text-3xl font-bold text-gray-900">{citasHoy.length}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Hoy</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 border-l-[3px] border-l-amber-400">
            <p className="text-3xl font-bold text-gray-900">{pendientes}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Pendientes</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 border-l-[3px] border-l-primary">
            <p className="text-3xl font-bold text-gray-900">{confirmadas}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Confirmadas</p>
          </div>
        </div>

        {/* Hero — próxima cita */}
        {proxCita && (
          <div className="rounded-2xl p-5 relative overflow-hidden bg-primary">
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
            <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white/5" />

            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mb-3 relative">
              Próxima cita
            </p>

            <div className="flex items-start justify-between gap-4 relative">
              <div className="flex-1 min-w-0">
                <p className="text-white text-xl font-bold leading-tight">{proxCita.mascota?.nombre}</p>
                <p className="text-white/70 text-sm mt-0.5">{proxCita.mascota?.especie} · {proxCita.mascota?.raza}</p>
                <p className="text-white/60 text-xs mt-3">{proxCita.servicio?.nombre}</p>
                <p className="text-white/60 text-xs mt-0.5">{proxCita.owner?.nombre}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-white text-4xl font-bold leading-none">
                  {proxCita.slot?.hora_inicio?.slice(0, 5)}
                </p>
                <p className="text-white/60 text-xs mt-1">
                  {proxCita.slot?.fecha === todayStr ? 'Hoy' : proxCita.slot?.fecha?.slice(5).replace('-', '/')}
                </p>
                <span className={`mt-2 inline-block text-xs px-2.5 py-1 rounded-full font-semibold ${
                  proxCita.estado === 'confirmada'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-300/30 text-amber-100'
                }`}>
                  {proxCita.estado === 'confirmada' ? 'Confirmada' : 'Pendiente'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Week strip */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Agenda</p>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
            {weekDays.map(d => {
              const dateStr = fmt(d)
              const isSelected = dateStr === selectedDate
              const isToday = dateStr === todayStr
              const count = citas.filter(c => c.slot?.fecha === dateStr).length
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex-shrink-0 flex flex-col items-center py-3 px-3.5 rounded-2xl transition-all duration-150 ${
                    isSelected
                      ? 'bg-primary shadow-sm'
                      : 'bg-white border border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <span className={`text-[10px] font-semibold uppercase ${isSelected ? 'text-white/70' : 'text-gray-400'}`}>
                    {DIAS[d.getDay()]}
                  </span>
                  <span className={`text-lg font-bold leading-tight my-1 ${
                    isSelected ? 'text-white' : isToday ? 'text-primary' : 'text-gray-900'
                  }`}>
                    {d.getDate()}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    count > 0
                      ? isSelected ? 'bg-white/60' : 'bg-primary'
                      : 'bg-transparent'
                  }`} />
                </button>
              )
            })}
          </div>
        </div>

        {/* Citas del día */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            {selectedDate === todayStr ? 'Citas de hoy' : `Citas del ${selectedDate.slice(5).replace('-', '/')}`}
          </p>
          {citasDelDia.length === 0 ? (
            <EmptyState
              icon="📅"
              title="Sin citas este día"
              description="No hay citas programadas. Los clientes pueden reservar desde tu link público."
            />
          ) : (
            citasDelDia.map(cita => (
              <div key={cita.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
                <div className="flex items-start gap-3">
                  {/* Barra de estado */}
                  <div className="flex flex-col items-center flex-shrink-0 pt-1">
                    <div className={`w-1 h-12 rounded-full ${ESTADO_BAR[cita.estado] ?? 'bg-gray-200'}`} />
                  </div>

                  {/* Hora */}
                  <div className="text-center min-w-[48px] flex-shrink-0">
                    <p className="text-base font-bold text-primary leading-none">
                      {cita.slot?.hora_inicio?.slice(0, 5)}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {cita.servicio?.duracion_min}min
                    </p>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="font-bold text-sm text-gray-900">{cita.mascota?.nombre}</p>
                      <Badge estado={cita.estado} />
                    </div>
                    <p className="text-xs text-gray-400">{cita.mascota?.especie} · {cita.mascota?.raza}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
                      <p className="text-xs text-gray-400">{cita.servicio?.nombre} · {cita.servicio?.precio}€</p>
                      <p className="text-xs text-gray-400">{cita.owner?.nombre}</p>
                    </div>
                    {cita.notas_cliente && (
                      <p className="text-xs text-amber-700 mt-2 italic bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-100">
                        "{cita.notas_cliente}"
                      </p>
                    )}
                  </div>

                  {/* Acciones */}
                  {cita.estado === 'pendiente' && (
                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => setCitaAccion({ cita, accion: 'confirmar' })}
                        className="w-8 h-8 rounded-lg bg-primary text-white text-sm font-bold flex items-center justify-center hover:bg-primary/90 transition-colors"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => setCitaAccion({ cita, accion: 'cancelar' })}
                        className="w-8 h-8 rounded-lg bg-red-50 text-red-400 text-sm font-bold flex items-center justify-center hover:bg-red-100 transition-colors border border-red-100"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>

      <BottomNav active="panel" />

      <Modal
        open={!!citaAccion}
        title={citaAccion?.accion === 'confirmar' ? 'Confirmar cita' : 'Cancelar cita'}
        confirmLabel={citaAccion?.accion === 'confirmar' ? 'Sí, confirmar' : 'Sí, cancelar'}
        confirmVariant={citaAccion?.accion === 'confirmar' ? 'primary' : 'danger'}
        onClose={() => setCitaAccion(null)}
        onConfirm={handleCambiarEstado}
      >
        {citaAccion?.accion === 'confirmar'
          ? `¿Confirmas la cita de ${citaAccion.cita.mascota?.nombre} a las ${citaAccion.cita.slot?.hora_inicio}?`
          : `¿Cancelas la cita de ${citaAccion?.cita.mascota?.nombre} a las ${citaAccion?.cita.slot?.hora_inicio}?`}
      </Modal>
    </div>
  )
}
```

- [ ] **Step 2: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 6: MisMascotas page

**Files:**
- Modify: `frontend/src/pages/MisMascotas.tsx`

- [ ] **Step 1: Reemplazar MisMascotas.tsx completo**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockMascotas, mockCitas, mockOwner } from '../data/mock'
import { Badge, EmptyState, BottomNav } from '../components/ui'
import type { Mascota } from '../types'

function calcularEdad(fecha: string): string {
  const nacimiento = new Date(fecha)
  const hoy = new Date()
  const años = hoy.getFullYear() - nacimiento.getFullYear()
  return años === 0 ? '< 1 año' : `${años} año${años !== 1 ? 's' : ''}`
}

function especieEmoji(especie: string): string {
  return especie === 'Perro' ? '🐶' : especie === 'Gato' ? '🐱' : '🐾'
}

export function MisMascotas() {
  const navigate = useNavigate()
  const [mascotas] = useState<Mascota[]>(mockMascotas)
  const [expandida, setExpandida] = useState<string | null>(mascotas[0]?.id ?? null)

  const citasPorMascota = (mascotaId: string) =>
    mockCitas.filter(c => c.mascota_id === mascotaId)

  return (
    <div className="min-h-screen bg-white overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs">🐾</div>
            <span className="font-bold text-gray-900">Mis mascotas</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-sm text-gray-400">{mockOwner.nombre}</span>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {mockOwner.nombre.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">

        {/* Perfil del dueño */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary text-base font-bold flex-shrink-0">
            {mockOwner.nombre.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 truncate">{mockOwner.nombre}</p>
            <p className="text-sm text-gray-400 truncate">{mockOwner.telefono}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-2xl font-bold text-primary">{mascotas.length}</p>
            <p className="text-xs text-gray-400">mascota{mascotas.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Header sección */}
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Mis mascotas</p>
          <button className="text-xs font-semibold text-primary border border-primary/20 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors">
            + Agregar
          </button>
        </div>

        {mascotas.length === 0 ? (
          <EmptyState
            icon="🐾"
            title="Aún no tienes mascotas"
            description="Agrega tu primera mascota para empezar a reservar citas."
            ctaLabel="Agregar mascota"
            onCta={() => {}}
          />
        ) : (
          mascotas.map(mascota => {
            const citas = citasPorMascota(mascota.id)
            const isOpen = expandida === mascota.id
            const proximaCita = citas.find(c => c.slot?.fecha && c.slot.fecha >= new Date().toISOString().split('T')[0])

            return (
              <div key={mascota.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                {/* Header de la mascota */}
                <div
                  className="px-4 py-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandida(isOpen ? null : mascota.id)}
                >
                  <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-2xl flex-shrink-0">
                    {especieEmoji(mascota.especie)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-base leading-tight truncate">{mascota.nombre}</p>
                    <p className="text-sm text-gray-400 truncate">{mascota.raza} · {calcularEdad(mascota.fecha_nacimiento)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs font-medium text-gray-400">
                      {citas.length} cita{citas.length !== 1 ? 's' : ''}
                    </span>
                    <svg
                      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                      className={`text-gray-300 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Badges de info */}
                <div className="px-4 pb-3 flex flex-wrap gap-2 border-b border-gray-100">
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                    {mascota.especie}
                  </span>
                  {proximaCita && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-primary">
                      Próx. {proximaCita.slot?.fecha?.slice(5).replace('-', '/')}
                    </span>
                  )}
                  {mascota.notas && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-100">
                      Alerta médica
                    </span>
                  )}
                </div>

                {/* Expandido */}
                {isOpen && (
                  <div className="px-4 py-4">
                    {mascota.notas && (
                      <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-100">
                        <p className="text-xs font-semibold text-amber-700 mb-0.5">Nota clínica</p>
                        <p className="text-xs text-amber-600">{mascota.notas}</p>
                      </div>
                    )}

                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">
                      Historial de citas
                    </p>

                    {citas.length === 0 ? (
                      <p className="text-sm text-gray-400 py-2">Sin citas registradas.</p>
                    ) : (
                      <div className="space-y-0 mb-4">
                        {citas.map(cita => (
                          <div
                            key={cita.id}
                            className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900">{cita.servicio?.nombre}</p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {cita.slot?.fecha?.slice(5).replace('-', '/')} · {cita.slot?.hora_inicio?.slice(0, 5)} · {cita.servicio?.precio}€
                              </p>
                            </div>
                            <Badge estado={cita.estado} />
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      className="w-full py-2.5 text-sm font-semibold text-primary border border-primary/20 rounded-xl hover:bg-green-50 transition-colors"
                      onClick={() => navigate('/')}
                    >
                      Reservar cita para {mascota.nombre} →
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      <BottomNav active="mascotas" />
    </div>
  )
}
```

- [ ] **Step 2: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 7: Configuracion page

**Files:**
- Modify: `frontend/src/pages/Configuracion.tsx`

- [ ] **Step 1: Actualizar solo las partes visuales de Configuracion.tsx**

Cambiar el wrapper principal y el header (líneas 131–149):

```tsx
// Reemplazar:
<div className="min-h-screen overflow-x-hidden" style={{ background: '#F5F0E8' }}>
  {/* Header */}
  <header className="bg-white border-b border-border sticky top-0 z-10">
    <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/dashboard')} className="text-text-secondary hover:text-text-primary text-sm">
          ← Dashboard
        </button>
        <span className="text-border">|</span>
        <span className="font-bold text-text-primary text-sm">Configuración</span>
      </div>
      <button
        onClick={() => navigate(`/c/${clinica.slug}`)}
        className="text-xs font-semibold text-primary hover:underline"
      >
        Ver mi página →
      </button>
    </div>
  </header>

// Por:
<div className="min-h-screen bg-white overflow-x-hidden pb-20">
  {/* Header */}
  <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
    <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs">🐾</div>
        <span className="font-bold text-gray-900 text-sm">Configuración</span>
      </div>
      <button
        onClick={() => navigate(`/c/${clinica.slug}`)}
        className="text-xs font-semibold text-primary hover:underline"
      >
        Ver página →
      </button>
    </div>
  </header>
```

Cambiar el greeting (líneas 154–157):

```tsx
// Reemplazar:
<div>
  <p className="text-xl font-bold text-text-primary">{clinica.nombre}</p>
  <p className="text-xs text-text-secondary mt-0.5 font-mono">vetbook.es/c/{clinica.slug}</p>
</div>

// Por:
<div>
  <p className="text-xl font-bold text-gray-900 tracking-tight">{clinica.nombre}</p>
  <p className="text-xs text-gray-400 mt-0.5 font-mono">vetbook.es/c/{clinica.slug}</p>
</div>
```

Cambiar los tabs (líneas 160–172) — de fondo verde activo a segmented control con borde:

```tsx
// Reemplazar:
<div className="flex gap-1 bg-white rounded-card p-1 border border-border">
  {(['perfil', 'servicios', 'disponibilidad'] as Tab[]).map(t => (
    <button
      key={t}
      onClick={() => setTab(t)}
      className={`flex-1 py-2 text-xs font-bold rounded-btn transition-colors ${
        tab === t ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'
      }`}
    >
      {t === 'perfil' ? '🏥 Perfil' : t === 'servicios' ? '💊 Servicios' : '📅 Disponibilidad'}
    </button>
  ))}
</div>

// Por:
<div className="flex border border-gray-200 rounded-xl p-1">
  {(['perfil', 'servicios', 'disponibilidad'] as Tab[]).map(t => (
    <button
      key={t}
      onClick={() => setTab(t)}
      className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
        tab === t
          ? 'bg-primary text-white shadow-sm'
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      {t === 'perfil' ? 'Perfil' : t === 'servicios' ? 'Servicios' : 'Horarios'}
    </button>
  ))}
</div>
```

Añadir `<BottomNav active="config" />` justo antes del primer `<Modal` (línea ~322):

```tsx
      </div>

      <BottomNav active="config" />

      {/* Modal: Servicio */}
      <Modal
```

Añadir el import de BottomNav en la línea de imports (línea 4):

```tsx
// Reemplazar:
import { Button, Card, Input, Modal } from '../components/ui'

// Por:
import { Button, Card, Input, Modal, BottomNav } from '../components/ui'
```

- [ ] **Step 2: Verificar TypeScript**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Task 8: ClinicaPage

**Files:**
- Modify: `frontend/src/pages/ClinicaPage.tsx`

- [ ] **Step 1: Actualizar partes visuales de ClinicaPage.tsx**

Cambiar el wrapper y header (líneas 39–53):

```tsx
// Reemplazar:
<div className="min-h-screen bg-background">
  {/* Header */}
  <header className="bg-white border-b border-border sticky top-0 z-10">
    <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
      <button
        onClick={() => navigate('/')}
        className="text-text-secondary hover:text-text-primary transition-colors text-sm flex items-center gap-1"
      >
        ← Volver
      </button>
      <span className="text-border">|</span>
      <span className="font-semibold text-text-primary text-sm truncate">{clinica.nombre}</span>
    </div>
  </header>

// Por:
<div className="min-h-screen bg-white">
  {/* Header */}
  <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
    <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
      <button
        onClick={() => navigate('/')}
        className="text-gray-400 hover:text-gray-700 transition-colors text-sm flex items-center gap-1"
      >
        ← Volver
      </button>
      <span className="text-gray-200">|</span>
      <span className="font-semibold text-gray-900 text-sm truncate">{clinica.nombre}</span>
    </div>
  </header>
```

Cambiar info header (líneas 62–74) — rating con estrella limpia:

```tsx
// Reemplazar:
<div className="flex items-start justify-between gap-4">
  <div className="flex-1 min-w-0">
    <h1 className="text-xl font-bold text-text-primary mb-1">{clinica.nombre}</h1>
    <p className="text-sm text-text-secondary mb-1">📍 {clinica.direccion}</p>
    <p className="text-sm text-text-secondary mb-1">📞 {clinica.telefono}</p>
    <div className="flex items-center gap-1 text-sm text-amber-500 font-medium mt-2">
      ★★★★★ <span className="text-text-secondary font-normal ml-1">4.8 (48 valoraciones)</span>
    </div>
  </div>
  <Button onClick={() => navigate(`/c/${slug}/reservar`)} size="lg" className="flex-shrink-0">
    Reservar cita
  </Button>
</div>

// Por:
<div className="flex items-start justify-between gap-4">
  <div className="flex-1 min-w-0">
    <h1 className="text-xl font-bold text-gray-900 tracking-tight mb-1">{clinica.nombre}</h1>
    <p className="text-sm text-gray-400 mb-1">{clinica.direccion}</p>
    <p className="text-sm text-gray-400 mb-1">{clinica.telefono}</p>
    <div className="flex items-center gap-1 text-sm text-amber-400 font-medium mt-2">
      ★★★★★ <span className="text-gray-400 font-normal ml-1">4.8 (48 valoraciones)</span>
    </div>
  </div>
  <Button onClick={() => navigate(`/c/${slug}/reservar`)} size="lg" className="flex-shrink-0">
    Reservar cita
  </Button>
</div>
```

Cambiar los títulos de secciones (h2) para consistencia tipográfica:

```tsx
// Reemplazar ambas:
<h2 className="font-semibold text-text-primary mb-3">Servicios disponibles</h2>
<h2 className="font-semibold text-text-primary mb-3">Próxima disponibilidad</h2>

// Por:
<h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Servicios disponibles</h2>
<h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Próxima disponibilidad</h2>
```

- [ ] **Step 2: Verificar TypeScript final**

```
cd frontend && npx tsc --noEmit
```
Esperado: sin errores.

---

## Verificación final

Después de todos los tasks, arrancar el servidor de desarrollo y comprobar visualmente:

```
cd frontend && npm run dev
```

Revisar en navegador (localhost:5173):
- [ ] Login: fondo blanco, toggle verde activo, banner verde
- [ ] Dashboard: fondo blanco, stats con borde izquierdo de color, week strip con pill verde, BottomNav visible
- [ ] MisMascotas: cards blancas, sin colores por índice, BottomNav visible
- [ ] Configuración: tabs segmented control, BottomNav visible
- [ ] ClinicaPage: header limpio, tipografía gris
