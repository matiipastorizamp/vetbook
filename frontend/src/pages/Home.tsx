import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { getClinicas } from '../lib/services'
import { ClinicaCard } from '../components/ClinicaCard'
import { Button } from '../components/ui'
import type { Clinica } from '../types'

const CIUDADES = ['Todas', 'Palma', 'Inca', 'Manacor', 'Alcúdia', 'Sóller']

export function Home() {
  const navigate = useNavigate()
  const [ciudad, setCiudad] = useState('Todas')
  const [busqueda, setBusqueda] = useState('')
  const [clinicas, setClinicas] = useState<Clinica[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getClinicas()
      .then(setClinicas)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const clinicasFiltradas = useMemo(() => {
    return clinicas.filter(c => {
      const matchCiudad = ciudad === 'Todas' || c.ciudad === ciudad
      const matchBusqueda = !busqueda || c.nombre.toLowerCase().includes(busqueda.toLowerCase())
      return matchCiudad && matchBusqueda
    })
  }, [clinicas, ciudad, busqueda])

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>VetBook — Reserva cita veterinaria online en España</title>
        <meta name="description" content="Reserva cita en tu veterinario en 2 minutos. Sin llamadas ni colas. Clínicas en Mallorca y toda España." />
        <meta property="og:title" content="VetBook — Reserva cita veterinaria online" />
        <meta property="og:description" content="Reserva cita en tu veterinario en 2 minutos. Sin llamadas ni colas." />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://vetbook-two.vercel.app/" />
      </Helmet>

      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <span className="text-xl">🐾</span>
            <span className="font-bold text-primary text-lg">VetBook</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/precios')}
              className="text-sm text-gray-500 hover:text-gray-900 font-medium hidden sm:block"
            >
              Precios
            </button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
              Iniciar sesión
            </Button>
            <Button size="sm" onClick={() => navigate('/onboarding')}>
              Registra tu clínica
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-white border-b border-border">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent rounded-full opacity-40 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-14 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-accent text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-primary/10">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            {loading ? 'Cargando clínicas...' : `${clinicas.length} clínicas disponibles en Mallorca`}
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold text-text-primary mb-5 leading-[1.1] tracking-tight">
            Tu veterinario,<br />
            <span className="text-primary">sin esperas</span>
          </h1>

          <p className="text-text-secondary text-base sm:text-xl mb-10 max-w-md mx-auto leading-relaxed">
            Reserva cita online en 2 minutos. Sin llamadas. Recordatorio por WhatsApp incluido.
          </p>

          {/* Buscador */}
          <div className="bg-white border border-border rounded-[16px] shadow-lg p-2 max-w-xl mx-auto flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3">
              <svg className="w-4 h-4 text-text-secondary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar clínica..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className="flex-1 py-2.5 text-sm focus:outline-none bg-transparent text-text-primary placeholder-text-secondary/60"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={ciudad}
                onChange={e => setCiudad(e.target.value)}
                className="px-3 py-2.5 rounded-[10px] border border-border text-sm text-text-secondary focus:outline-none focus:border-primary bg-background"
              >
                {CIUDADES.map(c => (
                  <option key={c} value={c}>{c === 'Todas' ? '📍 Ciudad' : c}</option>
                ))}
              </select>
              <Button size="sm" className="px-5 rounded-[10px]" onClick={() => document.getElementById('clinicas-lista')?.scrollIntoView({ behavior: 'smooth' })}>
                Buscar
              </Button>
            </div>
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-8 flex-wrap">
            {[
              { icon: '✅', text: 'Confirmación inmediata' },
              { icon: '📱', text: 'Recordatorio WhatsApp' },
              { icon: '🔒', text: 'Sin registro previo' },
            ].map(({ icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 text-xs text-text-secondary">
                <span>{icon}</span>{text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Clínicas */}
      <main id="clinicas-lista" className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-bold text-text-primary text-lg">
              {ciudad === 'Todas' ? 'Clínicas disponibles' : `Clínicas en ${ciudad}`}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {loading ? 'Cargando...' : `${clinicasFiltradas.length} resultado${clinicasFiltradas.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden animate-pulse">
                <div className="h-40 bg-gray-100" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : clinicasFiltradas.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-5xl mb-4 block">🔍</span>
            <p className="text-text-secondary font-medium">No encontramos clínicas con esos criterios</p>
            <button
              className="mt-4 text-sm text-primary hover:underline"
              onClick={() => { setCiudad('Todas'); setBusqueda('') }}
            >
              Ver todas las clínicas →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {clinicasFiltradas.map(c => <ClinicaCard key={c.id} clinica={c} />)}
          </div>
        )}
      </main>

      {/* CTA clínicas */}
      <section className="relative overflow-hidden bg-primary mt-6">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/5 rounded-full" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 py-12 sm:py-16 text-center">
          <p className="text-white/70 text-sm mb-2 font-medium uppercase tracking-widest">Para clínicas</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            ¿Gestionas tu agenda por WhatsApp?
          </h2>
          <p className="text-white/80 mb-8 max-w-md mx-auto">
            Con VetBook tus clientes reservan solos. Tú confirmas con un clic. €49/mes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-gray-50"
              onClick={() => navigate('/onboarding')}
            >
              Empezar 30 días gratis →
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="text-white border border-white/30 hover:bg-white/10"
              onClick={() => navigate('/precios')}
            >
              Ver precios
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-text-secondary">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span>🐾</span>
            <span className="font-semibold text-text-primary">VetBook</span>
          </div>
          <p>© 2026 VetBook · Reservas online para veterinarias en España</p>
        </div>
      </footer>
    </div>
  )
}
