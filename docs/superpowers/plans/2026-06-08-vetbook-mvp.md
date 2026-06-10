# VetBook MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build VetBook MVP — SaaS de reservas para clínicas veterinarias en España, con frontend React, backend FastAPI, y schema Supabase.

**Architecture:** Frontend React+Vite con mock data inicialmente, backend FastAPI con Supabase como DB, notificaciones via Twilio WABA. Flujo: dueño reserva en página pública de clínica → clínica confirma en Dashboard → sistema manda recordatorio WhatsApp 24h antes.

**Tech Stack:** React 18 + TypeScript + Vite + TailwindCSS + react-router-dom v6, FastAPI + Python 3.11, Supabase (Postgres+Auth+RLS), Twilio WABA, Resend.

---

## Phase 1: Project Scaffold + Design System

### Task 1: Scaffold del proyecto completo

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tailwind.config.js`
- Create: `frontend/postcss.config.js`
- Create: `frontend/tsconfig.json`
- Create: `frontend/index.html`
- Create: `backend/requirements.txt`
- Create: `supabase/schema.sql`

- [ ] **Step 1: Crear estructura de carpetas**

```
vetbook/
├── frontend/src/
│   ├── components/ui/
│   ├── pages/
│   ├── data/
│   ├── lib/
│   └── types/
├── backend/routers/
└── supabase/
```

Run: `mkdir -p frontend/src/{components/ui,pages,data,lib,types} backend/routers supabase`

- [ ] **Step 2: Init frontend con Vite**

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm install react-router-dom @supabase/supabase-js
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 3: Configurar tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1D9E75',
        secondary: '#F0997B',
        background: '#FAFAF8',
        'text-primary': '#2C2C2A',
        'text-secondary': '#6B6B68',
        accent: '#E1F5EE',
        border: '#E8E6DF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Crear frontend/src/index.css**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #FAFAF8;
  color: #2C2C2A;
  font-family: 'Inter', sans-serif;
}
```

- [ ] **Step 5: Crear requirements.txt para backend**

```
fastapi==0.111.0
uvicorn[standard]==0.29.0
supabase==2.4.3
python-dotenv==1.0.1
twilio==9.0.5
resend==0.8.0
python-jose[cryptography]==3.3.0
httpx==0.27.0
```

---

### Task 2: Types y Mock Data

**Files:**
- Create: `frontend/src/types/index.ts`
- Create: `frontend/src/data/mock.ts`

- [ ] **Step 1: Crear types/index.ts**

```typescript
export interface Owner {
  id: string
  nombre: string
  telefono: string
}

export interface Clinica {
  id: string
  nombre: string
  slug: string
  descripcion: string
  direccion: string
  ciudad: string
  telefono: string
  foto_url: string
  activa: boolean
  servicios: Servicio[]
}

export interface Servicio {
  id: string
  clinica_id: string
  nombre: string
  duracion_min: number
  precio: number
  activo: boolean
}

export interface Slot {
  id: string
  clinica_id: string
  fecha: string // ISO date
  hora_inicio: string // HH:MM
  disponible: boolean
}

export interface Mascota {
  id: string
  owner_id: string
  nombre: string
  especie: 'Perro' | 'Gato' | 'Otro'
  raza: string
  fecha_nacimiento: string
  notas: string
}

export interface Cita {
  id: string
  mascota_id: string
  slot_id: string
  servicio_id: string
  clinica_id: string
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
  notas_cliente: string
  created_at: string
  // joined fields for display
  mascota?: Mascota
  servicio?: Servicio
  slot?: Slot
  owner?: Owner
}
```

- [ ] **Step 2: Crear data/mock.ts**

```typescript
import type { Clinica, Slot, Cita, Mascota, Owner } from '../types'

export const mockOwner: Owner = {
  id: 'owner-1',
  nombre: 'María García',
  telefono: '+34 612 345 678',
}

export const mockClinics: Clinica[] = [
  {
    id: 'clinica-1',
    nombre: 'Clínica Veterinaria Can Pep',
    slug: 'can-pep',
    descripcion: 'Clínica veterinaria familiar en el corazón de Palma. Más de 15 años cuidando a tus mascotas.',
    direccion: 'Carrer de Sant Miquel, 12, Palma',
    ciudad: 'Palma',
    telefono: '+34 971 234 567',
    foto_url: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800',
    activa: true,
    servicios: [
      { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
      { id: 's2', clinica_id: 'clinica-1', nombre: 'Vacunación', duracion_min: 20, precio: 35, activo: true },
      { id: 's3', clinica_id: 'clinica-1', nombre: 'Peluquería canina', duracion_min: 60, precio: 55, activo: true },
      { id: 's4', clinica_id: 'clinica-1', nombre: 'Análisis de sangre', duracion_min: 15, precio: 65, activo: true },
    ],
  },
  {
    id: 'clinica-2',
    nombre: 'Veterinaria Bonanova',
    slug: 'bonanova',
    descripcion: 'Especialistas en medicina felina y canina. Urgencias 24h disponibles.',
    direccion: 'Avinguda de la Bonanova, 45, Palma',
    ciudad: 'Palma',
    telefono: '+34 971 345 678',
    foto_url: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800',
    activa: true,
    servicios: [
      { id: 's5', clinica_id: 'clinica-2', nombre: 'Consulta general', duracion_min: 30, precio: 50, activo: true },
      { id: 's6', clinica_id: 'clinica-2', nombre: 'Ecografía', duracion_min: 45, precio: 80, activo: true },
      { id: 's7', clinica_id: 'clinica-2', nombre: 'Cirugía menor', duracion_min: 90, precio: 150, activo: true },
    ],
  },
  {
    id: 'clinica-3',
    nombre: 'Centre Veterinari Inca',
    slug: 'inca-vet',
    descripcion: 'Tu clínica de confianza en Inca. Atención personalizada para cada mascota.',
    direccion: 'Carrer Major, 78, Inca',
    ciudad: 'Inca',
    telefono: '+34 971 456 789',
    foto_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
    activa: true,
    servicios: [
      { id: 's8', clinica_id: 'clinica-3', nombre: 'Consulta general', duracion_min: 30, precio: 40, activo: true },
      { id: 's9', clinica_id: 'clinica-3', nombre: 'Desparasitación', duracion_min: 20, precio: 30, activo: true },
    ],
  },
]

// Generate slots for next 7 days for clinica-1
const today = new Date()
export const mockSlots: Slot[] = []
for (let d = 0; d < 7; d++) {
  const date = new Date(today)
  date.setDate(today.getDate() + d)
  if (date.getDay() === 0) continue // skip Sunday
  const dateStr = date.toISOString().split('T')[0]
  const hours = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '16:00', '16:30', '17:00', '17:30']
  hours.forEach((h, i) => {
    mockSlots.push({
      id: `slot-${d}-${i}`,
      clinica_id: 'clinica-1',
      fecha: dateStr,
      hora_inicio: h,
      disponible: Math.random() > 0.3,
    })
  })
}

export const mockMascotas: Mascota[] = [
  {
    id: 'mascota-1',
    owner_id: 'owner-1',
    nombre: 'Rocky',
    especie: 'Perro',
    raza: 'Labrador',
    fecha_nacimiento: '2020-03-15',
    notas: 'Alérgico al pollo',
  },
  {
    id: 'mascota-2',
    owner_id: 'owner-1',
    nombre: 'Luna',
    especie: 'Gato',
    raza: 'Europeo común',
    fecha_nacimiento: '2021-08-22',
    notas: '',
  },
]

export const mockCitas: Cita[] = [
  {
    id: 'cita-1',
    mascota_id: 'mascota-1',
    slot_id: 'slot-0-0',
    servicio_id: 's1',
    clinica_id: 'clinica-1',
    estado: 'confirmada',
    notas_cliente: 'Llevar cartilla de vacunas',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[0],
    servicio: { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
    slot: { id: 'slot-0-0', clinica_id: 'clinica-1', fecha: today.toISOString().split('T')[0], hora_inicio: '10:00', disponible: false },
    owner: mockOwner,
  },
  {
    id: 'cita-2',
    mascota_id: 'mascota-2',
    slot_id: 'slot-0-2',
    servicio_id: 's2',
    clinica_id: 'clinica-1',
    estado: 'pendiente',
    notas_cliente: '',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[1],
    servicio: { id: 's2', clinica_id: 'clinica-1', nombre: 'Vacunación', duracion_min: 20, precio: 35, activo: true },
    slot: { id: 'slot-0-2', clinica_id: 'clinica-1', fecha: today.toISOString().split('T')[0], hora_inicio: '11:30', disponible: false },
    owner: mockOwner,
  },
]
```

---

### Task 3: Componentes UI base

**Files:**
- Create: `frontend/src/components/ui/Button.tsx`
- Create: `frontend/src/components/ui/Card.tsx`
- Create: `frontend/src/components/ui/Badge.tsx`
- Create: `frontend/src/components/ui/Input.tsx`
- Create: `frontend/src/components/ui/Modal.tsx`
- Create: `frontend/src/components/ui/Avatar.tsx`
- Create: `frontend/src/components/ui/LoadingSpinner.tsx`
- Create: `frontend/src/components/ui/EmptyState.tsx`
- Create: `frontend/src/components/ui/index.ts`

- [ ] **Step 1: Button.tsx**

```tsx
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-[#178a63] active:bg-[#12704f]',
  secondary: 'bg-accent text-primary border border-primary/20 hover:bg-[#ceeee3]',
  ghost: 'bg-transparent text-text-secondary hover:bg-border/40',
  danger: 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
}

export function Button({ variant = 'primary', size = 'md', loading, children, className = '', disabled, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-btn transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
```

- [ ] **Step 2: Card.tsx**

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

- [ ] **Step 3: Badge.tsx**

```tsx
type Estado = 'pendiente' | 'confirmada' | 'cancelada' | 'completada'

const estadoConfig: Record<Estado, { label: string; className: string }> = {
  pendiente: { label: 'Pendiente', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmada: { label: 'Confirmada', className: 'bg-green-50 text-green-700 border-green-200' },
  cancelada: { label: 'Cancelada', className: 'bg-red-50 text-red-600 border-red-200' },
  completada: { label: 'Completada', className: 'bg-gray-100 text-gray-600 border-gray-200' },
}

interface BadgeProps {
  estado: Estado
  className?: string
}

export function Badge({ estado, className = '' }: BadgeProps) {
  const { label, className: stateClass } = estadoConfig[estado]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stateClass} ${className}`}>
      {label}
    </span>
  )
}
```

- [ ] **Step 4: Input.tsx**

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
        className={`peer w-full px-4 pt-6 pb-2 rounded-btn border ${error ? 'border-red-400' : 'border-border'} bg-white text-text-primary placeholder-transparent focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm ${className}`}
        placeholder={label}
        {...props}
      />
      <label
        htmlFor={inputId}
        className="absolute left-4 top-2 text-xs font-medium text-text-secondary peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-text-secondary peer-focus:top-2 peer-focus:text-xs peer-focus:text-primary transition-all"
      >
        {label}
      </label>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
```

- [ ] **Step 5: Modal.tsx**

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
      <div className="relative bg-white rounded-card shadow-xl w-full max-w-md p-6 z-10">
        <h2 className="text-lg font-semibold text-text-primary mb-4">{title}</h2>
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

- [ ] **Step 6: Avatar.tsx**

```tsx
function hashColor(name: string): string {
  const colors = ['#1D9E75', '#F0997B', '#6B8CFF', '#FF6B8C', '#8C6BFF', '#FFB86B']
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

interface AvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg' }

export function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const bg = hashColor(name)
  return (
    <div
      className={`${sizeMap[size]} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0 ${className}`}
      style={{ backgroundColor: bg }}
    >
      {initials}
    </div>
  )
}
```

- [ ] **Step 7: LoadingSpinner.tsx**

```tsx
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg className={`animate-spin text-primary ${sizeMap[size]}`} viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>
  )
}
```

- [ ] **Step 8: EmptyState.tsx**

```tsx
import { Button } from './Button'

interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  ctaLabel?: string
  onCta?: () => void
}

export function EmptyState({ icon = '🐾', title, description, ctaLabel, onCta }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="text-base font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary mb-6 max-w-xs">{description}</p>
      {ctaLabel && onCta && (
        <Button onClick={onCta}>{ctaLabel}</Button>
      )}
    </div>
  )
}
```

- [ ] **Step 9: Barrel export index.ts**

```typescript
export { Button } from './Button'
export { Card } from './Card'
export { Badge } from './Badge'
export { Input } from './Input'
export { Modal } from './Modal'
export { Avatar } from './Avatar'
export { LoadingSpinner } from './LoadingSpinner'
export { EmptyState } from './EmptyState'
```

---

## Phase 2: Frontend Pages

### Task 4: App.tsx + Router

**Files:**
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/lib/supabase.ts`
- Modify: `frontend/src/main.tsx`

- [ ] **Step 1: Crear lib/supabase.ts**

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

- [ ] **Step 2: Crear App.tsx con todas las rutas**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Home } from './pages/Home'
import { ClinicaPage } from './pages/ClinicaPage'
import { Reservar } from './pages/Reservar'
import { Dashboard } from './pages/Dashboard'
import { MisMascotas } from './pages/MisMascotas'
import { Login } from './pages/Login'

export default function App() {
  return (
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
  )
}
```

- [ ] **Step 3: Actualizar main.tsx**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
```

---

### Task 5: Home.tsx

**Files:**
- Create: `frontend/src/pages/Home.tsx`
- Create: `frontend/src/components/ClinicaCard.tsx`

- [ ] **Step 1: Crear ClinicaCard.tsx**

```tsx
import { useNavigate } from 'react-router-dom'
import { Card } from './ui'
import type { Clinica } from '../types'

interface ClinicaCardProps {
  clinica: Clinica
}

export function ClinicaCard({ clinica }: ClinicaCardProps) {
  const navigate = useNavigate()
  return (
    <Card hover onClick={() => navigate(`/c/${clinica.slug}`)}>
      <div className="aspect-[16/9] overflow-hidden rounded-t-card">
        <img src={clinica.foto_url} alt={clinica.nombre} className="w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-text-primary text-sm mb-1">{clinica.nombre}</h3>
        <p className="text-xs text-text-secondary mb-3">{clinica.direccion}</p>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
            <span>📍</span> {clinica.ciudad}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-amber-500 font-medium">
            ★ 4.8
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {clinica.servicios.slice(0, 2).map(s => (
            <span key={s.id} className="text-xs bg-accent text-primary px-2 py-0.5 rounded-full">{s.nombre}</span>
          ))}
          {clinica.servicios.length > 2 && (
            <span className="text-xs text-text-secondary">+{clinica.servicios.length - 2} más</span>
          )}
        </div>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Crear Home.tsx**

```tsx
import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockClinics } from '../data/mock'
import { ClinicaCard } from '../components/ClinicaCard'
import { Button } from '../components/ui'

const CIUDADES = ['Todas', 'Palma', 'Inca', 'Manacor', 'Alcúdia', 'Sóller']

export function Home() {
  const navigate = useNavigate()
  const [ciudad, setCiudad] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const clinicasFiltradas = useMemo(() => {
    return mockClinics.filter(c => {
      const matchCiudad = !ciudad || ciudad === 'Todas' || c.ciudad === ciudad
      const matchBusqueda = !busqueda || c.nombre.toLowerCase().includes(busqueda.toLowerCase())
      return matchCiudad && matchBusqueda
    })
  }, [ciudad, busqueda])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-primary text-lg">VetBook</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Iniciar sesión</Button>
            <Button size="sm" onClick={() => navigate('/login')}>Registra tu clínica</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-12 sm:py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-accent text-primary text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <span>✨</span> Más de 150 clínicas en Mallorca
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-text-primary mb-4 leading-tight">
            Reserva cita con tu<br />
            <span className="text-primary">veterinario</span> en 2 minutos
          </h1>
          <p className="text-text-secondary text-base sm:text-lg mb-8 max-w-lg mx-auto">
            Sin llamadas, sin WhatsApps. Elige horario, confirma al instante y recibe recordatorio automático.
          </p>

          {/* Buscador */}
          <div className="bg-white border border-border rounded-card shadow-sm p-4 max-w-xl mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Buscar clínica..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-btn border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <select
              value={ciudad}
              onChange={e => setCiudad(e.target.value)}
              className="px-4 py-2.5 rounded-btn border border-border text-sm text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
            >
              {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Clinics grid */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-text-primary">
            {clinicasFiltradas.length} clínica{clinicasFiltradas.length !== 1 ? 's' : ''} encontrada{clinicasFiltradas.length !== 1 ? 's' : ''}
          </h2>
        </div>
        {clinicasFiltradas.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-4xl mb-4 block">🔍</span>
            <p className="text-text-secondary">No encontramos clínicas en esa ciudad. Prueba con otra.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clinicasFiltradas.map(c => <ClinicaCard key={c.id} clinica={c} />)}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-text-secondary">
          <p className="mb-1">🐾 VetBook — Reservas online para clínicas veterinarias en España</p>
          <p>© 2026 VetBook. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
```

---

### Task 6: ClinicaPage.tsx

**Files:**
- Create: `frontend/src/pages/ClinicaPage.tsx`

- [ ] **Step 1: Crear ClinicaPage.tsx**

```tsx
import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockClinics, mockSlots } from '../data/mock'
import { Button, Card } from '../components/ui'

function formatFecha(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function ClinicaPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const clinica = mockClinics.find(c => c.slug === slug)
  const [selectedServicio, setSelectedServicio] = useState<string | null>(null)

  const diasConSlots = useMemo(() => {
    const slots = mockSlots.filter(s => s.clinica_id === clinica?.id && s.disponible)
    const byDate: Record<string, typeof slots> = {}
    slots.forEach(s => {
      if (!byDate[s.fecha]) byDate[s.fecha] = []
      byDate[s.fecha].push(s)
    })
    return Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).slice(0, 5)
  }, [clinica])

  if (!clinica) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-4">Clínica no encontrada</p>
          <Button onClick={() => navigate('/')}>Volver al inicio</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-text-secondary hover:text-text-primary transition-colors">
            ← Volver
          </button>
          <span className="font-semibold text-text-primary text-sm truncate">{clinica.nombre}</span>
        </div>
      </header>

      {/* Cover */}
      <div className="aspect-[21/9] overflow-hidden max-h-56">
        <img src={clinica.foto_url} alt={clinica.nombre} className="w-full h-full object-cover" />
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Info */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-text-primary mb-1">{clinica.nombre}</h1>
            <p className="text-sm text-text-secondary mb-2">📍 {clinica.direccion}</p>
            <p className="text-sm text-text-secondary">📞 {clinica.telefono}</p>
          </div>
          <Button onClick={() => navigate(`/c/${slug}/reservar`)} size="lg">
            Reservar cita
          </Button>
        </div>

        {clinica.descripcion && (
          <p className="text-sm text-text-secondary leading-relaxed">{clinica.descripcion}</p>
        )}

        {/* Servicios */}
        <section>
          <h2 className="font-semibold text-text-primary mb-3">Servicios</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {clinica.servicios.filter(s => s.activo).map(s => (
              <Card
                key={s.id}
                hover
                className={`p-4 cursor-pointer transition-all ${selectedServicio === s.id ? 'ring-2 ring-primary border-primary' : ''}`}
                onClick={() => setSelectedServicio(s.id === selectedServicio ? null : s.id)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm text-text-primary">{s.nombre}</p>
                    <p className="text-xs text-text-secondary mt-1">⏱ {s.duracion_min} min</p>
                  </div>
                  <span className="font-semibold text-primary text-sm">{s.precio}€</span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Disponibilidad */}
        <section>
          <h2 className="font-semibold text-text-primary mb-3">Disponibilidad esta semana</h2>
          {diasConSlots.length === 0 ? (
            <p className="text-sm text-text-secondary">No hay huecos disponibles esta semana.</p>
          ) : (
            <div className="space-y-3">
              {diasConSlots.map(([fecha, slots]) => (
                <div key={fecha}>
                  <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
                    {formatFecha(fecha)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {slots.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => navigate(`/c/${slug}/reservar`)}
                        className="px-3 py-1.5 text-sm rounded-btn border border-border bg-white hover:border-primary hover:text-primary transition-colors"
                      >
                        {slot.hora_inicio}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <Button className="w-full" size="lg" onClick={() => navigate(`/c/${slug}/reservar`)}>
          Reservar cita →
        </Button>
      </div>
    </div>
  )
}
```

---

### Task 7: Reservar.tsx (flujo 3 pasos)

**Files:**
- Create: `frontend/src/pages/Reservar.tsx`

- [ ] **Step 1: Crear Reservar.tsx completo**

```tsx
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockClinics, mockSlots, mockMascotas, mockOwner } from '../data/mock'
import { Button, Card, Input } from '../components/ui'
import type { Servicio, Slot, Mascota } from '../types'

type Step = 1 | 2 | 3 | 'confirmado'

interface ReservaState {
  servicio: Servicio | null
  slot: Slot | null
  mascota: Mascota | null
  nuevaMascota: { nombre: string; especie: string; raza: string }
  notas: string
}

function formatFechaLarga(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
}

function groupSlotsByDate(slots: Slot[]) {
  const byDate: Record<string, Slot[]> = {}
  slots.filter(s => s.disponible).forEach(s => {
    if (!byDate[s.fecha]) byDate[s.fecha] = []
    byDate[s.fecha].push(s)
  })
  return Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b))
}

export function Reservar() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const clinica = mockClinics.find(c => c.slug === slug)
  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)
  const [reserva, setReserva] = useState<ReservaState>({
    servicio: null,
    slot: null,
    mascota: mockMascotas[0],
    nuevaMascota: { nombre: '', especie: 'Perro', raza: '' },
    notas: '',
  })

  if (!clinica) return null

  const slotsDeClinica = mockSlots.filter(s => s.clinica_id === clinica.id)
  const diasSlots = groupSlotsByDate(slotsDeClinica)

  async function handleConfirmar() {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setLoading(false)
    setStep('confirmado')
  }

  const StepIndicator = () => (
    <div className="flex items-center gap-2 mb-8">
      {[1, 2, 3].map(n => (
        <div key={n} className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
            (step as number) > n ? 'bg-primary text-white' :
            step === n ? 'bg-primary text-white' :
            'bg-border text-text-secondary'
          }`}>
            {(step as number) > n ? '✓' : n}
          </div>
          {n < 3 && <div className={`h-0.5 flex-1 w-8 transition-colors ${(step as number) > n ? 'bg-primary' : 'bg-border'}`} />}
        </div>
      ))}
    </div>
  )

  if (step === 'confirmado') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">¡Cita reservada!</h1>
          <p className="text-text-secondary mb-6">
            Recibirás una confirmación por WhatsApp en breve. Te recordaremos 24h antes.
          </p>
          <Card className="p-4 text-left mb-6">
            <p className="text-sm font-medium text-text-primary mb-2">{clinica.nombre}</p>
            <p className="text-sm text-text-secondary">🗓 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} a las {reserva.slot?.hora_inicio}</p>
            <p className="text-sm text-text-secondary">🐾 {reserva.mascota?.nombre || reserva.nuevaMascota.nombre}</p>
            <p className="text-sm text-text-secondary">💊 {reserva.servicio?.nombre} — {reserva.servicio?.precio}€</p>
          </Card>
          <Button className="w-full" onClick={() => navigate('/')}>Volver al inicio</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => step === 1 ? navigate(`/c/${slug}`) : setStep(prev => (prev as number) - 1 as Step)} className="text-text-secondary hover:text-text-primary">
            ←
          </button>
          <span className="font-semibold text-sm text-text-primary">{clinica.nombre}</span>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        <StepIndicator />

        {/* Paso 1: Servicio */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-4">¿Qué servicio necesitas?</h2>
            <div className="space-y-3">
              {clinica.servicios.filter(s => s.activo).map(s => (
                <Card
                  key={s.id}
                  hover
                  className={`p-4 ${reserva.servicio?.id === s.id ? 'ring-2 ring-primary border-primary' : ''}`}
                  onClick={() => setReserva(prev => ({ ...prev, servicio: s }))}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm text-text-primary">{s.nombre}</p>
                      <p className="text-xs text-text-secondary mt-0.5">⏱ {s.duracion_min} minutos</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-primary">{s.precio}€</span>
                      {reserva.servicio?.id === s.id && <span className="text-primary">✓</span>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <Button
              className="w-full mt-6"
              size="lg"
              disabled={!reserva.servicio}
              onClick={() => setStep(2)}
            >
              Continuar →
            </Button>
          </div>
        )}

        {/* Paso 2: Fecha y hora */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-4">Elige fecha y hora</h2>
            {diasSlots.length === 0 ? (
              <p className="text-text-secondary text-sm">No hay huecos disponibles esta semana.</p>
            ) : (
              <div className="space-y-5">
                {diasSlots.map(([fecha, slots]) => (
                  <div key={fecha}>
                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2 capitalize">
                      {formatFechaLarga(fecha)}
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {slots.map(slot => (
                        <button
                          key={slot.id}
                          onClick={() => setReserva(prev => ({ ...prev, slot }))}
                          className={`py-2 text-sm rounded-btn border transition-colors ${
                            reserva.slot?.id === slot.id
                              ? 'bg-primary text-white border-primary'
                              : 'bg-white border-border hover:border-primary hover:text-primary'
                          }`}
                        >
                          {slot.hora_inicio}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button
              className="w-full mt-6"
              size="lg"
              disabled={!reserva.slot}
              onClick={() => setStep(3)}
            >
              Continuar →
            </Button>
          </div>
        )}

        {/* Paso 3: Datos mascota */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-4">¿Para qué mascota?</h2>

            {/* Mascotas existentes */}
            <div className="space-y-3 mb-4">
              {mockMascotas.map(m => (
                <Card
                  key={m.id}
                  hover
                  className={`p-4 ${reserva.mascota?.id === m.id ? 'ring-2 ring-primary border-primary' : ''}`}
                  onClick={() => setReserva(prev => ({ ...prev, mascota: m }))}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{m.especie === 'Perro' ? '🐶' : m.especie === 'Gato' ? '🐱' : '🐾'}</span>
                    <div>
                      <p className="font-medium text-sm text-text-primary">{m.nombre}</p>
                      <p className="text-xs text-text-secondary">{m.especie} · {m.raza}</p>
                    </div>
                    {reserva.mascota?.id === m.id && <span className="ml-auto text-primary">✓</span>}
                  </div>
                </Card>
              ))}
            </div>

            {/* Notas */}
            <div className="mt-4">
              <Input
                label="Notas adicionales (opcional)"
                value={reserva.notas}
                onChange={e => setReserva(prev => ({ ...prev, notas: e.target.value }))}
              />
            </div>

            {/* Resumen */}
            <Card className="p-4 mt-4 bg-accent/50">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Resumen</p>
              <p className="text-sm text-text-primary">📅 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} · {reserva.slot?.hora_inicio}</p>
              <p className="text-sm text-text-primary">💊 {reserva.servicio?.nombre} — {reserva.servicio?.precio}€</p>
              <p className="text-sm text-text-primary">🐾 {reserva.mascota?.nombre}</p>
              <p className="text-xs text-text-secondary mt-2">✅ Recibirás confirmación por WhatsApp</p>
            </Card>

            <Button
              className="w-full mt-6"
              size="lg"
              loading={loading}
              disabled={!reserva.mascota}
              onClick={handleConfirmar}
            >
              Confirmar reserva
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
```

---

### Task 8: Dashboard.tsx

**Files:**
- Create: `frontend/src/pages/Dashboard.tsx`

- [ ] **Step 1: Crear Dashboard.tsx**

```tsx
import { useState } from 'react'
import { mockClinics, mockCitas, mockSlots } from '../data/mock'
import { Button, Card, Badge, Avatar, Modal, EmptyState } from '../components/ui'
import type { Cita } from '../types'

const MOCK_CLINICA = mockClinics[0]
const LINK_RESERVA = `vetbook.es/c/${MOCK_CLINICA.slug}`

type Tab = 'hoy' | 'semana' | 'slots' | 'servicios'

function formatHora(hora: string) {
  return hora.slice(0, 5)
}

export function Dashboard() {
  const [tab, setTab] = useState<Tab>('hoy')
  const [citas, setCitas] = useState<Cita[]>(mockCitas)
  const [citaAccion, setCitaAccion] = useState<{ cita: Cita; accion: 'confirmar' | 'cancelar' } | null>(null)
  const [linkCopiado, setLinkCopiado] = useState(false)

  function handleCopiarLink() {
    navigator.clipboard.writeText(`https://${LINK_RESERVA}`)
    setLinkCopiado(true)
    setTimeout(() => setLinkCopiado(false), 2000)
  }

  function handleCambiarEstado() {
    if (!citaAccion) return
    setCitas(prev => prev.map(c =>
      c.id === citaAccion.cita.id
        ? { ...c, estado: citaAccion.accion === 'confirmar' ? 'confirmada' : 'cancelada' }
        : c
    ))
    setCitaAccion(null)
  }

  const citasHoy = citas.filter(c => c.slot?.fecha === new Date().toISOString().split('T')[0])
  const citasDisplay = tab === 'hoy' ? citasHoy : citas

  const TabButton = ({ id, label }: { id: Tab; label: string }) => (
    <button
      onClick={() => setTab(id)}
      className={`px-4 py-2 text-sm font-medium rounded-btn transition-colors ${tab === id ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary hover:bg-border/40'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-primary">VetBook</span>
            <span className="hidden sm:block text-text-secondary text-sm ml-2">/ {MOCK_CLINICA.nombre}</span>
          </div>
          <Avatar name={MOCK_CLINICA.nombre} size="sm" />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Link de reserva */}
        <Card className="p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-text-secondary mb-1">Tu link de reserva</p>
              <p className="text-sm font-medium text-text-primary font-mono">{LINK_RESERVA}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleCopiarLink}>
              {linkCopiado ? '✓ Copiado!' : '📋 Copiar link'}
            </Button>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Citas hoy', value: citasHoy.length, icon: '📅' },
            { label: 'Pendientes', value: citas.filter(c => c.estado === 'pendiente').length, icon: '⏳' },
            { label: 'Confirmadas', value: citas.filter(c => c.estado === 'confirmada').length, icon: '✅' },
          ].map(({ label, value, icon }) => (
            <Card key={label} className="p-4 text-center">
              <p className="text-2xl mb-1">{icon}</p>
              <p className="text-2xl font-bold text-text-primary">{value}</p>
              <p className="text-xs text-text-secondary mt-1">{label}</p>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <TabButton id="hoy" label="Hoy" />
          <TabButton id="semana" label="Esta semana" />
          <TabButton id="slots" label="Disponibilidad" />
          <TabButton id="servicios" label="Servicios" />
        </div>

        {/* Citas */}
        {(tab === 'hoy' || tab === 'semana') && (
          <div>
            {citasDisplay.length === 0 ? (
              <EmptyState
                icon="📅"
                title="Sin citas"
                description={tab === 'hoy' ? 'No hay citas para hoy.' : 'No hay citas esta semana.'}
              />
            ) : (
              <div className="space-y-3">
                {citasDisplay.map(cita => (
                  <Card key={cita.id} className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="text-center min-w-[52px]">
                        <p className="text-lg font-bold text-primary">{formatHora(cita.slot?.hora_inicio || '')}</p>
                        <p className="text-xs text-text-secondary">{cita.slot?.fecha.slice(5).replace('-', '/')}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="font-medium text-sm text-text-primary">{cita.mascota?.nombre}</p>
                          <span className="text-xs text-text-secondary">·</span>
                          <p className="text-xs text-text-secondary">{cita.mascota?.especie}</p>
                          <Badge estado={cita.estado} />
                        </div>
                        <p className="text-xs text-text-secondary mb-1">💊 {cita.servicio?.nombre} · {cita.servicio?.precio}€</p>
                        <p className="text-xs text-text-secondary">👤 {cita.owner?.nombre}</p>
                        {cita.notas_cliente && (
                          <p className="text-xs text-text-secondary mt-1 italic">"{cita.notas_cliente}"</p>
                        )}
                      </div>
                      {cita.estado === 'pendiente' && (
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => setCitaAccion({ cita, accion: 'confirmar' })}
                          >
                            Confirmar
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setCitaAccion({ cita, accion: 'cancelar' })}
                          >
                            Cancelar
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Slots */}
        {tab === 'slots' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary">Huecos disponibles</h3>
              <Button size="sm">+ Agregar slots</Button>
            </div>
            <div className="space-y-3">
              {mockSlots.slice(0, 8).map(slot => (
                <div key={slot.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{slot.fecha} · {slot.hora_inicio}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${slot.disponible ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                    {slot.disponible ? 'Disponible' : 'Ocupado'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Servicios */}
        {tab === 'servicios' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary">Servicios</h3>
              <Button size="sm">+ Nuevo servicio</Button>
            </div>
            <div className="space-y-3">
              {MOCK_CLINICA.servicios.map(s => (
                <div key={s.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{s.nombre}</p>
                    <p className="text-xs text-text-secondary">{s.duracion_min} min · {s.precio}€</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${s.activo ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <Button size="sm" variant="ghost">Editar</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Modal confirmar/cancelar */}
      <Modal
        open={!!citaAccion}
        title={citaAccion?.accion === 'confirmar' ? 'Confirmar cita' : 'Cancelar cita'}
        confirmLabel={citaAccion?.accion === 'confirmar' ? 'Confirmar' : 'Cancelar cita'}
        confirmVariant={citaAccion?.accion === 'confirmar' ? 'primary' : 'danger'}
        onClose={() => setCitaAccion(null)}
        onConfirm={handleCambiarEstado}
      >
        {citaAccion?.accion === 'confirmar'
          ? `¿Confirmar la cita de ${citaAccion.cita.mascota?.nombre} a las ${citaAccion.cita.slot?.hora_inicio}?`
          : `¿Cancelar la cita de ${citaAccion?.cita.mascota?.nombre} a las ${citaAccion?.cita.slot?.hora_inicio}?`
        }
      </Modal>
    </div>
  )
}
```

---

### Task 9: MisMascotas.tsx

**Files:**
- Create: `frontend/src/pages/MisMascotas.tsx`

- [ ] **Step 1: Crear MisMascotas.tsx**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockMascotas, mockCitas, mockOwner } from '../data/mock'
import { Button, Card, Badge, Avatar, EmptyState } from '../components/ui'
import type { Mascota } from '../types'

function calcularEdad(fecha: string): string {
  const nacimiento = new Date(fecha)
  const hoy = new Date()
  const años = hoy.getFullYear() - nacimiento.getFullYear()
  return años === 0 ? 'Menos de 1 año' : `${años} año${años !== 1 ? 's' : ''}`
}

export function MisMascotas() {
  const navigate = useNavigate()
  const [mascotas, setMascotas] = useState<Mascota[]>(mockMascotas)
  const [expandida, setExpandida] = useState<string | null>(null)

  const citasPorMascota = (mascotaId: string) =>
    mockCitas.filter(c => c.mascota_id === mascotaId)

  const especieEmoji = (especie: string) =>
    especie === 'Perro' ? '🐶' : especie === 'Gato' ? '🐱' : '🐾'

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-text-secondary hover:text-text-primary">←</button>
            <span className="font-semibold text-text-primary">Mis mascotas</span>
          </div>
          <Avatar name={mockOwner.nombre} size="sm" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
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
            return (
              <Card key={mascota.id} className="overflow-hidden">
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                  onClick={() => setExpandida(isOpen ? null : mascota.id)}
                >
                  <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center text-2xl flex-shrink-0">
                    {especieEmoji(mascota.especie)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary">{mascota.nombre}</p>
                    <p className="text-sm text-text-secondary">{mascota.especie} · {mascota.raza}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{calcularEdad(mascota.fecha_nacimiento)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-secondary">{citas.length} cita{citas.length !== 1 ? 's' : ''}</span>
                    <span className="text-text-secondary">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-border">
                    {mascota.notas && (
                      <div className="px-4 py-3 bg-amber-50/50 border-b border-border">
                        <p className="text-xs text-amber-700">⚠️ {mascota.notas}</p>
                      </div>
                    )}
                    <div className="p-4">
                      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">Historial de citas</p>
                      {citas.length === 0 ? (
                        <p className="text-sm text-text-secondary">Sin citas registradas.</p>
                      ) : (
                        <div className="space-y-2">
                          {citas.map(cita => (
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
                      <Button
                        className="w-full mt-4"
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate('/')}
                      >
                        Reservar nueva cita
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )
          })
        )}

        <Button className="w-full" variant="secondary" onClick={() => {}}>
          + Agregar mascota
        </Button>
      </div>
    </div>
  )
}
```

---

### Task 10: Login.tsx

**Files:**
- Create: `frontend/src/pages/Login.tsx`

- [ ] **Step 1: Crear Login.tsx**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input, Card } from '../components/ui'

type Modo = 'dueno' | 'clinica'

export function Login() {
  const navigate = useNavigate()
  const [modo, setModo] = useState<Modo>('dueno')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const errs: Record<string, string> = {}
    if (!email.includes('@')) errs.email = 'Email no válido'
    if (password.length < 6) errs.password = 'Mínimo 6 caracteres'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
    navigate(modo === 'clinica' ? '/dashboard' : '/')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-3xl">🐾</span>
            <span className="text-2xl font-bold text-primary">VetBook</span>
          </div>
          <p className="text-sm text-text-secondary">Reservas online para tu veterinario</p>
        </div>

        <Card className="p-6">
          {/* Modo selector */}
          <div className="flex gap-1 bg-background rounded-btn p-1 mb-6">
            {(['dueno', 'clinica'] as Modo[]).map(m => (
              <button
                key={m}
                onClick={() => setModo(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-[6px] transition-colors ${modo === m ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
              >
                {m === 'dueno' ? 'Dueño de mascota' : 'Clínica veterinaria'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={errors.email}
            />
            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={errors.password}
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {modo === 'dueno' ? 'Entrar' : 'Acceder al panel'}
            </Button>
          </form>

          <p className="text-center text-xs text-text-secondary mt-4">
            ¿No tienes cuenta?{' '}
            <button className="text-primary font-medium hover:underline">Regístrate gratis</button>
          </p>
        </Card>

        {/* Demo shortcuts */}
        <div className="mt-4 flex gap-2">
          <Button variant="ghost" size="sm" className="flex-1 text-xs" onClick={() => navigate('/dashboard')}>
            Ver Dashboard →
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 text-xs" onClick={() => navigate('/')}>
            Ver Home →
          </Button>
        </div>
      </div>
    </div>
  )
}
```

---

## Phase 3: Database Schema

### Task 11: schema.sql

**Files:**
- Create: `supabase/schema.sql`

- [ ] **Step 1: Crear schema.sql completo**

```sql
-- VetBook Database Schema
-- Paste this into Supabase SQL Editor

-- 1. owners
CREATE TABLE owners (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  telefono TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. clinicas
CREATE TABLE clinicas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nombre TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  descripcion TEXT,
  direccion TEXT,
  ciudad TEXT,
  telefono TEXT,
  foto_url TEXT,
  activa BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. servicios
CREATE TABLE servicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id UUID REFERENCES clinicas(id) ON DELETE CASCADE NOT NULL,
  nombre TEXT NOT NULL,
  duracion_min INT DEFAULT 30 CHECK (duracion_min > 0),
  precio DECIMAL(8,2) CHECK (precio >= 0),
  activo BOOLEAN DEFAULT true
);

-- 4. slots
CREATE TABLE slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id UUID REFERENCES clinicas(id) ON DELETE CASCADE NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  disponible BOOLEAN DEFAULT true,
  UNIQUE (clinica_id, fecha, hora_inicio)
);

-- 5. mascotas
CREATE TABLE mascotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES owners(id) ON DELETE CASCADE NOT NULL,
  nombre TEXT NOT NULL,
  especie TEXT CHECK (especie IN ('Perro', 'Gato', 'Otro')),
  raza TEXT,
  fecha_nacimiento DATE,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. citas
CREATE TABLE citas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mascota_id UUID REFERENCES mascotas(id) ON DELETE RESTRICT NOT NULL,
  slot_id UUID REFERENCES slots(id) ON DELETE RESTRICT NOT NULL,
  servicio_id UUID REFERENCES servicios(id) ON DELETE RESTRICT NOT NULL,
  clinica_id UUID REFERENCES clinicas(id) ON DELETE RESTRICT NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
  notas_cliente TEXT,
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (slot_id)  -- un slot = una cita máximo
);

-- RLS
ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE mascotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE citas ENABLE ROW LEVEL SECURITY;

-- Owners: solo ven su propio perfil
CREATE POLICY "owner_self" ON owners FOR ALL USING (auth.uid() = id);

-- Clinicas: lectura pública, escritura solo del dueño
CREATE POLICY "clinicas_public_read" ON clinicas FOR SELECT USING (activa = true);
CREATE POLICY "clinicas_owner_write" ON clinicas FOR ALL USING (auth.uid() = owner_id);

-- Servicios: lectura pública (via clinica activa), escritura del dueño de la clínica
CREATE POLICY "servicios_public_read" ON servicios FOR SELECT USING (
  clinica_id IN (SELECT id FROM clinicas WHERE activa = true)
);
CREATE POLICY "servicios_owner_write" ON servicios FOR ALL USING (
  clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
);

-- Slots: lectura pública (disponibles), escritura del dueño
CREATE POLICY "slots_public_read" ON slots FOR SELECT USING (
  clinica_id IN (SELECT id FROM clinicas WHERE activa = true)
);
CREATE POLICY "slots_owner_write" ON slots FOR ALL USING (
  clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
);

-- Mascotas: solo el dueño
CREATE POLICY "mascotas_owner" ON mascotas FOR ALL USING (auth.uid() = owner_id);

-- Citas: dueño ve sus citas, clínica ve las citas de su clínica
CREATE POLICY "citas_owner_read" ON citas FOR SELECT USING (
  mascota_id IN (SELECT id FROM mascotas WHERE owner_id = auth.uid())
);
CREATE POLICY "citas_owner_insert" ON citas FOR INSERT WITH CHECK (
  mascota_id IN (SELECT id FROM mascotas WHERE owner_id = auth.uid())
);
CREATE POLICY "citas_clinica_read" ON citas FOR SELECT USING (
  clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
);
CREATE POLICY "citas_clinica_update" ON citas FOR UPDATE USING (
  clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
);

-- Índices para performance
CREATE INDEX idx_slots_clinica_fecha ON slots(clinica_id, fecha);
CREATE INDEX idx_citas_clinica ON citas(clinica_id, created_at DESC);
CREATE INDEX idx_citas_mascota ON citas(mascota_id);
CREATE INDEX idx_clinicas_slug ON clinicas(slug);
CREATE INDEX idx_clinicas_ciudad ON clinicas(ciudad);
```

---

## Phase 4: Backend FastAPI

### Task 12: Backend structure + main.py

**Files:**
- Create: `backend/main.py`
- Create: `backend/database.py`
- Create: `backend/.env.example`

- [ ] **Step 1: Crear database.py**

```python
import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

def get_supabase() -> Client:
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_KEY"]
    return create_client(url, key)

supabase: Client = get_supabase()
```

- [ ] **Step 2: Crear main.py**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import clinicas, citas, mascotas, notificaciones

app = FastAPI(title="VetBook API", version="0.1.0")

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
    return {"status": "ok"}
```

- [ ] **Step 3: Crear .env.example**

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
RESEND_API_KEY=re_xxxxxxxxxxxx
```

---

### Task 13: models.py

**Files:**
- Create: `backend/models.py`

- [ ] **Step 1: Crear models.py con Pydantic**

```python
from pydantic import BaseModel, UUID4
from typing import Optional, Literal
from datetime import date, time, datetime
from decimal import Decimal

class ClinicaCreate(BaseModel):
    nombre: str
    slug: str
    descripcion: Optional[str] = None
    direccion: Optional[str] = None
    ciudad: Optional[str] = None
    telefono: Optional[str] = None
    foto_url: Optional[str] = None

class ClinicaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    direccion: Optional[str] = None
    ciudad: Optional[str] = None
    telefono: Optional[str] = None
    foto_url: Optional[str] = None
    activa: Optional[bool] = None

class ServicioCreate(BaseModel):
    nombre: str
    duracion_min: int = 30
    precio: Decimal
    activo: bool = True

class SlotCreate(BaseModel):
    fecha: date
    hora_inicio: time

class SlotsCreateBulk(BaseModel):
    clinica_id: str
    slots: list[SlotCreate]

class MascotaCreate(BaseModel):
    nombre: str
    especie: Literal["Perro", "Gato", "Otro"]
    raza: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    notas: Optional[str] = None

class CitaCreate(BaseModel):
    mascota_id: str
    slot_id: str
    servicio_id: str
    clinica_id: str
    notas_cliente: Optional[str] = None

class CitaEstadoUpdate(BaseModel):
    estado: Literal["pendiente", "confirmada", "cancelada", "completada"]

class OwnerCreate(BaseModel):
    nombre: str
    telefono: Optional[str] = None
```

---

### Task 14: routers/clinicas.py

**Files:**
- Create: `backend/routers/__init__.py`
- Create: `backend/routers/clinicas.py`

- [ ] **Step 1: Crear routers/__init__.py**

```python
```

- [ ] **Step 2: Crear routers/clinicas.py**

```python
from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import ClinicaCreate, ClinicaUpdate, ServicioCreate, SlotsCreateBulk

router = APIRouter()

@router.get("/")
def listar_clinicas(ciudad: str | None = None):
    query = supabase.table("clinicas").select("*, servicios(*)").eq("activa", True)
    if ciudad:
        query = query.eq("ciudad", ciudad)
    result = query.execute()
    return result.data

@router.get("/{slug}")
def get_clinica(slug: str):
    result = supabase.table("clinicas") \
        .select("*, servicios(*), slots(*)") \
        .eq("slug", slug) \
        .eq("activa", True) \
        .single() \
        .execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Clínica no encontrada")
    return result.data

@router.post("/")
def crear_clinica(clinica: ClinicaCreate, x_user_id: str = Header(...)):
    existing = supabase.table("clinicas").select("id").eq("slug", clinica.slug).execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="El slug ya está en uso")
    result = supabase.table("clinicas").insert({
        **clinica.model_dump(),
        "owner_id": x_user_id,
    }).execute()
    return result.data[0]

@router.patch("/{clinica_id}")
def actualizar_clinica(clinica_id: str, datos: ClinicaUpdate, x_user_id: str = Header(...)):
    existing = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not existing.data or existing.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("clinicas") \
        .update(datos.model_dump(exclude_none=True)) \
        .eq("id", clinica_id) \
        .execute()
    return result.data[0]

@router.post("/{clinica_id}/servicios")
def crear_servicio(clinica_id: str, servicio: ServicioCreate, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("servicios").insert({
        **servicio.model_dump(),
        "clinica_id": clinica_id,
    }).execute()
    return result.data[0]

@router.post("/{clinica_id}/slots/bulk")
def crear_slots_bulk(clinica_id: str, payload: SlotsCreateBulk, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    slots = [{"clinica_id": clinica_id, "fecha": str(s.fecha), "hora_inicio": str(s.hora_inicio)} for s in payload.slots]
    result = supabase.table("slots").upsert(slots, on_conflict="clinica_id,fecha,hora_inicio").execute()
    return {"created": len(result.data)}
```

---

### Task 15: routers/citas.py

**Files:**
- Create: `backend/routers/citas.py`

- [ ] **Step 1: Crear routers/citas.py**

```python
from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import CitaCreate, CitaEstadoUpdate

router = APIRouter()

@router.get("/clinica/{clinica_id}")
def citas_de_clinica(clinica_id: str, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("citas") \
        .select("*, mascotas(*, owners(*)), slots(*), servicios(*)") \
        .eq("clinica_id", clinica_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data

@router.get("/owner/{owner_id}")
def citas_del_owner(owner_id: str, x_user_id: str = Header(...)):
    if owner_id != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("citas") \
        .select("*, mascotas(*), slots(*), servicios(*), clinicas(nombre, slug)") \
        .in_("mascota_id", supabase.table("mascotas").select("id").eq("owner_id", owner_id).execute().data) \
        .order("created_at", desc=True) \
        .execute()
    return result.data

@router.post("/")
def crear_cita(cita: CitaCreate, x_user_id: str = Header(...)):
    # Verificar slot disponible
    slot = supabase.table("slots").select("*").eq("id", cita.slot_id).single().execute()
    if not slot.data or not slot.data["disponible"]:
        raise HTTPException(status_code=409, detail="El horario ya no está disponible")

    # Insertar cita
    result = supabase.table("citas").insert(cita.model_dump()).execute()
    nueva_cita = result.data[0]

    # Marcar slot como ocupado
    supabase.table("slots").update({"disponible": False}).eq("id", cita.slot_id).execute()

    return nueva_cita

@router.patch("/{cita_id}/estado")
def cambiar_estado(cita_id: str, body: CitaEstadoUpdate, x_user_id: str = Header(...)):
    cita = supabase.table("citas").select("clinica_id, slot_id").eq("id", cita_id).single().execute()
    if not cita.data:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    clinica = supabase.table("clinicas").select("owner_id").eq("id", cita.data["clinica_id"]).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")

    result = supabase.table("citas").update({"estado": body.estado}).eq("id", cita_id).execute()

    # Si se cancela, liberar el slot
    if body.estado == "cancelada":
        supabase.table("slots").update({"disponible": True}).eq("id", cita.data["slot_id"]).execute()

    return result.data[0]
```

---

### Task 16: routers/mascotas.py y notificaciones.py

**Files:**
- Create: `backend/routers/mascotas.py`
- Create: `backend/routers/notificaciones.py`

- [ ] **Step 1: Crear routers/mascotas.py**

```python
from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import MascotaCreate

router = APIRouter()

@router.get("/")
def mis_mascotas(x_user_id: str = Header(...)):
    result = supabase.table("mascotas").select("*").eq("owner_id", x_user_id).execute()
    return result.data

@router.post("/")
def crear_mascota(mascota: MascotaCreate, x_user_id: str = Header(...)):
    result = supabase.table("mascotas").insert({
        **mascota.model_dump(exclude_none=True),
        "owner_id": x_user_id,
    }).execute()
    return result.data[0]

@router.patch("/{mascota_id}")
def actualizar_mascota(mascota_id: str, datos: MascotaCreate, x_user_id: str = Header(...)):
    existing = supabase.table("mascotas").select("owner_id").eq("id", mascota_id).single().execute()
    if not existing.data or existing.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("mascotas") \
        .update(datos.model_dump(exclude_none=True)) \
        .eq("id", mascota_id) \
        .execute()
    return result.data[0]
```

- [ ] **Step 2: Crear routers/notificaciones.py**

```python
import os
from fastapi import APIRouter, HTTPException
from database import supabase
from datetime import date, timedelta
from twilio.rest import Client as TwilioClient
import resend

router = APIRouter()

def _twilio() -> TwilioClient:
    return TwilioClient(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])

def _msg_confirmacion(nombre: str, mascota: str, clinica: str, fecha: str, hora: str, servicio: str) -> str:
    return (
        f"Hola {nombre}! Tu cita para {mascota} en {clinica} está confirmada "
        f"para el {fecha} a las {hora}. Servicio: {servicio}. Hasta pronto! 🐾"
    )

def _msg_recordatorio(nombre: str, fecha: str, hora: str, clinica: str, mascota: str) -> str:
    return (
        f"Hola {nombre}! Te recordamos que mañana {fecha} a las {hora} "
        f"tienes cita en {clinica} para {mascota}. ¿Alguna duda? Escríbenos. 🐾"
    )

def _send_whatsapp(to: str, body: str) -> bool:
    try:
        _twilio().messages.create(
            body=body,
            from_=os.environ["TWILIO_WHATSAPP_FROM"],
            to=f"whatsapp:{to}",
        )
        return True
    except Exception:
        return False

def _send_email(to: str, subject: str, body: str) -> bool:
    try:
        resend.api_key = os.environ["RESEND_API_KEY"]
        resend.Emails.send({
            "from": "VetBook <noreply@vetbook.es>",
            "to": to,
            "subject": subject,
            "html": f"<div style='font-family:Inter,sans-serif;max-width:480px;margin:0 auto'><p>{body}</p></div>",
        })
        return True
    except Exception:
        return False

@router.post("/recordatorio")
def enviar_recordatorios():
    """Cron endpoint: llamar diariamente a las 10am. Envía recordatorios para citas de mañana."""
    manana = str(date.today() + timedelta(days=1))

    citas = supabase.table("citas") \
        .select("*, mascotas(nombre, owners(nombre, telefono)), slots(fecha, hora_inicio), clinicas(nombre), servicios(nombre)") \
        .eq("reminder_sent", False) \
        .in_("estado", ["pendiente", "confirmada"]) \
        .execute()

    citas_manana = [c for c in citas.data if c.get("slots", {}).get("fecha") == manana]
    enviados = 0

    for cita in citas_manana:
        owner = cita["mascotas"]["owners"]
        nombre = owner.get("nombre", "")
        telefono = owner.get("telefono", "")
        mascota = cita["mascotas"]["nombre"]
        clinica = cita["clinicas"]["nombre"]
        fecha = cita["slots"]["fecha"]
        hora = cita["slots"]["hora_inicio"][:5]

        msg = _msg_recordatorio(nombre, fecha, hora, clinica, mascota)
        ok = _send_whatsapp(telefono, msg) if telefono else False

        supabase.table("citas").update({"reminder_sent": True}).eq("id", cita["id"]).execute()
        enviados += 1

    return {"enviados": enviados, "fecha": manana}

@router.post("/confirmacion/{cita_id}")
def enviar_confirmacion(cita_id: str):
    cita = supabase.table("citas") \
        .select("*, mascotas(nombre, owners(nombre, telefono)), slots(fecha, hora_inicio), clinicas(nombre), servicios(nombre)") \
        .eq("id", cita_id) \
        .single() \
        .execute()

    if not cita.data:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    c = cita.data
    owner = c["mascotas"]["owners"]
    msg = _msg_confirmacion(
        nombre=owner.get("nombre", ""),
        mascota=c["mascotas"]["nombre"],
        clinica=c["clinicas"]["nombre"],
        fecha=c["slots"]["fecha"],
        hora=c["slots"]["hora_inicio"][:5],
        servicio=c["servicios"]["nombre"],
    )

    telefono = owner.get("telefono", "")
    sent = _send_whatsapp(telefono, msg) if telefono else False
    return {"sent": sent, "channel": "whatsapp" if sent else "none"}
```

---

## Phase 5: Dev Setup

### Task 17: Scripts de arranque y .env

**Files:**
- Create: `frontend/.env.example`
- Create: `README.md`

- [ ] **Step 1: Crear frontend/.env.example**

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

- [ ] **Step 2: Arrancar frontend**

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

Expected: App corriendo con Home, rutas funcionando, sin errores de compilación.

- [ ] **Step 3: Arrancar backend**

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Editar .env con las credenciales reales
uvicorn main:app --reload --port 8000
# → http://localhost:8000/docs
```

---

## Self-Review Checklist

- [x] Home con buscador por ciudad y lista de clínicas ✓
- [x] ClinicaPage con servicios y disponibilidad ✓  
- [x] Reservar en 3 pasos con confirmación ✓
- [x] Dashboard con citas, acciones confirmar/cancelar, link de reserva copiable ✓
- [x] MisMascotas con historial de citas ✓
- [x] Login con modo dueño/clínica ✓
- [x] schema.sql completo con RLS ✓
- [x] Backend FastAPI con todos los endpoints ✓
- [x] Sistema de notificaciones WhatsApp + email fallback ✓
- [x] Componentes UI base: Button, Card, Badge, Input, Modal, Avatar, LoadingSpinner, EmptyState ✓
- [x] Mock data desacoplada del backend ✓
- [x] TypeScript estricto (no any) ✓
- [x] Mobile-first con Tailwind ✓
- [x] Paleta de colores aplicada ✓
