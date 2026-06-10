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
          <p className="text-5xl mb-4">🐾</p>
          <p className="text-text-secondary mb-4">Clínica no encontrada</p>
          <Button onClick={() => navigate('/')}>Volver al inicio</Button>
        </div>
      </div>
    )
  }

  return (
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

      {/* Cover */}
      <div className="aspect-[21/9] overflow-hidden max-h-56 bg-gray-100">
        <img src={clinica.foto_url} alt={clinica.nombre} className="w-full h-full object-cover" />
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Info header */}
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

        {clinica.descripcion && (
          <p className="text-sm text-text-secondary leading-relaxed">{clinica.descripcion}</p>
        )}

        {/* Servicios */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Servicios disponibles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {clinica.servicios.filter(s => s.activo).map(s => (
              <Card
                key={s.id}
                hover
                className={`p-4 ${selectedServicio === s.id ? 'ring-2 ring-primary border-primary' : ''}`}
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
          {selectedServicio && (
            <Button
              className="w-full mt-4"
              onClick={() => navigate(`/c/${slug}/reservar?servicio=${selectedServicio}`)}
            >
              Reservar este servicio →
            </Button>
          )}
        </section>

        {/* Disponibilidad */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Próxima disponibilidad</h2>
          {diasConSlots.length === 0 ? (
            <div className="text-center py-8 text-sm text-text-secondary">
              <p>No hay huecos disponibles esta semana.</p>
              <p className="mt-1">Llama al {clinica.telefono} para más información.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {diasConSlots.map(([fecha, slots]) => (
                <div key={fecha}>
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2 capitalize">
                    {formatFecha(fecha)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {slots.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => navigate(`/c/${slug}/reservar?slot=${slot.id}&step=2`)}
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
