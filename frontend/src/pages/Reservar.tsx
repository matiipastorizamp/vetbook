import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { getClinicaBySlug, getSlotsByClinica } from '../lib/services'
import { mockMascotas } from '../data/mock'
import { Button, Card, Input } from '../components/ui'
import type { Clinica, Servicio, Slot, Mascota } from '../types'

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

  const [clinica, setClinica] = useState<Clinica | null>(null)
  const [slots, setSlots] = useState<Slot[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const preSvcId = searchParams.get('servicio')
  const preSlotId = searchParams.get('slot')

  const [reserva, setReserva] = useState<ReservaState>({
    servicio: null,
    slot: null,
    mascota: mockMascotas[0] ?? null,
    notas: '',
  })
  const [step, setStep] = useState<Step>(1)

  useEffect(() => {
    if (!slug) return
    getClinicaBySlug(slug)
      .then(async c => {
        setClinica(c)
        const s = await getSlotsByClinica(c.id)
        setSlots(s)

        // Pre-seleccionar desde query params
        if (preSvcId) {
          const svc = c.servicios.find(sv => sv.id === preSvcId) ?? null
          setReserva(prev => ({ ...prev, servicio: svc }))
        }
        if (preSlotId) {
          const slot = s.find(sl => sl.id === preSlotId) ?? null
          setReserva(prev => ({ ...prev, slot }))
          setStep(slot ? 2 : 1)
        }
      })
      .catch(console.error)
      .finally(() => setLoadingData(false))
  }, [slug, preSvcId, preSlotId])

  async function handleConfirmar() {
    setConfirmLoading(true)
    // Demo: simula confirmación (no escribe a DB sin mascota real)
    await new Promise(r => setTimeout(r, 1000))
    setConfirmLoading(false)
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

  if (loadingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-text-secondary">Cargando disponibilidad...</p>
        </div>
      </div>
    )
  }

  if (!clinica) return null

  const serviciosActivos = (clinica.servicios ?? []).filter(s => s.activo)
  const diasSlots = groupSlotsByDate(slots)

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
              <p className="text-sm text-text-secondary">🗓 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} a las {reserva.slot?.hora_inicio?.slice(0, 5)}</p>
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
            {serviciosActivos.length === 0 ? (
              <p className="text-sm text-text-secondary py-8 text-center">Esta clínica aún no tiene servicios configurados.</p>
            ) : (
              <div className="space-y-3">
                {serviciosActivos.map(s => (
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
            )}
            <Button className="w-full mt-6" size="lg" disabled={!reserva.servicio} onClick={() => setStep(2)}>
              Continuar →
            </Button>
          </div>
        )}

        {/* Paso 2: Fecha y hora */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-1">Elige fecha y hora</h2>
            <p className="text-sm text-text-secondary mb-5">Huecos disponibles</p>
            {diasSlots.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-text-secondary text-sm">No hay huecos disponibles.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {diasSlots.map(([fecha, daySlots]) => (
                  <div key={fecha}>
                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2 capitalize">
                      {formatFechaLarga(fecha)}
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {daySlots.map(slot => (
                        <button
                          key={slot.id}
                          onClick={() => setReserva(prev => ({ ...prev, slot }))}
                          className={`py-2 text-sm rounded-btn border transition-colors ${
                            reserva.slot?.id === slot.id
                              ? 'bg-primary text-white border-primary'
                              : 'bg-white border-border hover:border-primary hover:text-primary'
                          }`}
                        >
                          {slot.hora_inicio.slice(0, 5)}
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

        {/* Paso 3: Mascota + confirmación */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-text-primary mb-1">¿Para qué mascota?</h2>
            <p className="text-sm text-text-secondary mb-5">Selecciona la mascota</p>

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

            <Input
              label="Notas para el veterinario (opcional)"
              value={reserva.notas}
              onChange={e => setReserva(prev => ({ ...prev, notas: e.target.value }))}
            />

            <Card className="p-4 mt-5 bg-accent/30 border-primary/10">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">Resumen de tu reserva</p>
              <div className="space-y-1.5">
                <p className="text-sm text-text-primary">📅 {reserva.slot ? formatFechaLarga(reserva.slot.fecha) : ''} · {reserva.slot?.hora_inicio?.slice(0, 5)}</p>
                <p className="text-sm text-text-primary">💊 {reserva.servicio?.nombre} — {reserva.servicio?.precio}€</p>
                <p className="text-sm text-text-primary">🐾 {reserva.mascota?.nombre}</p>
              </div>
              <p className="text-xs text-primary mt-3 font-medium">✅ Recibirás confirmación por WhatsApp</p>
            </Card>

            <Button
              className="w-full mt-5"
              size="lg"
              loading={confirmLoading}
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
