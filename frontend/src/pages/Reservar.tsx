import { useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { mockClinics, mockSlots, mockMascotas } from '../data/mock'
import { Button, Card, Input } from '../components/ui'
import type { Servicio, Slot, Mascota } from '../types'

type Step = 1 | 2 | 3 | 'confirmado'

interface ReservaState {
  servicio: Servicio | null
  slot: Slot | null
  mascota: Mascota | null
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
  const [searchParams] = useSearchParams()
  const clinica = mockClinics.find(c => c.slug === slug)

  const preSlotId = searchParams.get('slot')
  const preSvcId = searchParams.get('servicio')
  const preStep = Number(searchParams.get('step')) as Step || 1

  const preSlot = preSlotId ? mockSlots.find(s => s.id === preSlotId) ?? null : null
  const preServicio = preSvcId ? clinica?.servicios.find(s => s.id === preSvcId) ?? null : null

  const [step, setStep] = useState<Step>(preSlot ? 2 : preStep)
  const [loading, setLoading] = useState(false)
  const [reserva, setReserva] = useState<ReservaState>({
    servicio: preServicio,
    slot: preSlot,
    mascota: mockMascotas[0],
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

  function goBack() {
    if (step === 1) navigate(`/c/${slug}`)
    else setStep(prev => ((prev as number) - 1) as Step)
  }

  const StepIndicator = () => (
    <div className="flex items-center mb-8">
      {[1, 2, 3].map((n, idx) => (
        <div key={n} className="flex items-center flex-1 last:flex-none">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 transition-colors ${
            (step as number) > n ? 'bg-primary text-white' :
            step === n ? 'bg-primary text-white' :
            'bg-border text-text-secondary'
          }`}>
            {(step as number) > n ? '✓' : n}
          </div>
          {idx < 2 && <div className={`h-0.5 flex-1 mx-2 transition-colors ${(step as number) > n ? 'bg-primary' : 'bg-border'}`} />}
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
            Recibirás una confirmación por WhatsApp en breve. Te recordaremos 24h antes. 🐾
          </p>
          <Card className="p-4 text-left mb-6">
            <p className="text-sm font-semibold text-text-primary mb-3">{clinica.nombre}</p>
            <div className="space-y-1.5">
              <p className="text-sm text-text-secondary">🗓 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} a las {reserva.slot?.hora_inicio}</p>
              <p className="text-sm text-text-secondary">🐾 {reserva.mascota?.nombre} ({reserva.mascota?.especie})</p>
              <p className="text-sm text-text-secondary">💊 {reserva.servicio?.nombre} — {reserva.servicio?.precio}€</p>
              {reserva.notas && <p className="text-sm text-text-secondary">📝 {reserva.notas}</p>}
            </div>
          </Card>
          <Button className="w-full" onClick={() => navigate('/')}>Volver al inicio</Button>
          <button className="mt-3 text-sm text-text-secondary hover:text-primary" onClick={() => navigate('/mis-mascotas')}>
            Ver mis citas →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={goBack} className="text-text-secondary hover:text-text-primary text-sm">← Volver</button>
          <span className="text-border">|</span>
          <span className="font-semibold text-sm text-text-primary truncate">{clinica.nombre}</span>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        <StepIndicator />

        {/* Paso 1: Servicio */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-1">¿Qué servicio necesitas?</h2>
            <p className="text-sm text-text-secondary mb-5">Selecciona el tipo de consulta</p>
            <div className="space-y-3">
              {clinica.servicios.filter(s => s.activo).map(s => (
                <Card
                  key={s.id}
                  hover
                  className={`p-4 ${reserva.servicio?.id === s.id ? 'ring-2 ring-primary border-primary bg-accent/20' : ''}`}
                  onClick={() => setReserva(prev => ({ ...prev, servicio: s }))}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm text-text-primary">{s.nombre}</p>
                      <p className="text-xs text-text-secondary mt-0.5">⏱ {s.duracion_min} minutos</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-primary">{s.precio}€</span>
                      {reserva.servicio?.id === s.id && <span className="text-primary text-lg">✓</span>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <Button className="w-full mt-6" size="lg" disabled={!reserva.servicio} onClick={() => setStep(2)}>
              Continuar →
            </Button>
          </div>
        )}

        {/* Paso 2: Fecha y hora */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-1">Elige fecha y hora</h2>
            <p className="text-sm text-text-secondary mb-5">Huecos disponibles esta semana</p>
            {diasSlots.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-text-secondary text-sm">No hay huecos disponibles esta semana.</p>
              </div>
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
            <Button className="w-full mt-6" size="lg" disabled={!reserva.slot} onClick={() => setStep(3)}>
              Continuar →
            </Button>
          </div>
        )}

        {/* Paso 3: Mascota */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-1">¿Para qué mascota?</h2>
            <p className="text-sm text-text-secondary mb-5">Selecciona la mascota o añade una nueva</p>

            <div className="space-y-3 mb-4">
              {mockMascotas.map(m => (
                <Card
                  key={m.id}
                  hover
                  className={`p-4 ${reserva.mascota?.id === m.id ? 'ring-2 ring-primary border-primary bg-accent/20' : ''}`}
                  onClick={() => setReserva(prev => ({ ...prev, mascota: m }))}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{m.especie === 'Perro' ? '🐶' : m.especie === 'Gato' ? '🐱' : '🐾'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-text-primary">{m.nombre}</p>
                      <p className="text-xs text-text-secondary">{m.especie} · {m.raza}</p>
                    </div>
                    {reserva.mascota?.id === m.id && <span className="text-primary text-lg">✓</span>}
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-4">
              <Input
                label="Notas para el veterinario (opcional)"
                value={reserva.notas}
                onChange={e => setReserva(prev => ({ ...prev, notas: e.target.value }))}
              />
            </div>

            {/* Resumen */}
            <Card className="p-4 mt-5 bg-accent/30 border-primary/10">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">Resumen de tu reserva</p>
              <div className="space-y-1.5">
                <p className="text-sm text-text-primary">📅 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} · {reserva.slot?.hora_inicio}</p>
                <p className="text-sm text-text-primary">💊 {reserva.servicio?.nombre} — {reserva.servicio?.precio}€</p>
                <p className="text-sm text-text-primary">🐾 {reserva.mascota?.nombre}</p>
              </div>
              <p className="text-xs text-primary mt-3 font-medium">✅ Recibirás confirmación por WhatsApp</p>
            </Card>

            <Button
              className="w-full mt-5"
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
