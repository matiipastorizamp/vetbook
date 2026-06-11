import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { getClinicaBySlug, getSlotsByClinica } from '../lib/services'
import { Button, Card } from '../components/ui'
import type { Clinica, Slot } from '../types'

const DIAS_CAL = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function dowES(d: Date): number {
  return (d.getDay() + 6) % 7 // 0=Lun … 6=Dom
}

function calendarGrid(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1)
  const days = new Date(year, month + 1, 0).getDate()
  const grid: (number | null)[] = Array(dowES(first)).fill(null)
  for (let d = 1; d <= days; d++) grid.push(d)
  while (grid.length % 7 !== 0) grid.push(null)
  return grid
}

function fmtDiaLargo(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

export function ClinicaPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [clinica, setClinica] = useState<Clinica | null>(null)
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedServicio, setSelectedServicio] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const todayStr = toDateStr(new Date())
  const todayMonth = new Date().getMonth()
  const todayYear = new Date().getFullYear()

  const [calYear, setCalYear] = useState(todayYear)
  const [calMonth, setCalMonth] = useState(todayMonth)

  useEffect(() => {
    if (!slug) return
    getClinicaBySlug(slug)
      .then(async c => {
        setClinica(c)
        const s = await getSlotsByClinica(c.id)
        setSlots(s)
        // Auto-seleccionar el primer día con disponibilidad futura
        const nowTime = new Date().toTimeString().slice(0, 5)
        const first = s
          .filter(sl => sl.disponible && (
            sl.fecha > todayStr ||
            (sl.fecha === todayStr && sl.hora_inicio.slice(0, 5) > nowTime)
          ))
          .map(sl => sl.fecha)
          .sort()[0]
        if (first) {
          setSelectedDate(first)
          const d = new Date(first + 'T00:00:00')
          setCalYear(d.getFullYear())
          setCalMonth(d.getMonth())
        }
      })
      .catch(() => setClinica(null))
      .finally(() => setLoading(false))
  }, [slug])

  const nowTime = new Date().toTimeString().slice(0, 5)

  const availableDates = useMemo(() => {
    const s = new Set<string>()
    slots.filter(sl => sl.disponible && (
      sl.fecha > todayStr ||
      (sl.fecha === todayStr && sl.hora_inicio.slice(0, 5) > nowTime)
    )).forEach(sl => s.add(sl.fecha))
    return s
  }, [slots, todayStr, nowTime])

  const slotsDelDia = useMemo(() => {
    if (!selectedDate) return []
    return slots
      .filter(s => s.disponible && s.fecha === selectedDate && (
        s.fecha > todayStr ||
        (s.fecha === todayStr && s.hora_inicio.slice(0, 5) > nowTime)
      ))
      .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))
  }, [slots, selectedDate, todayStr, nowTime])

  const grid = useMemo(() => calendarGrid(calYear, calMonth), [calYear, calMonth])

  function prevMonth() {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1) }
    else setCalMonth(m => m - 1)
  }
  function nextMonth() {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1) }
    else setCalMonth(m => m + 1)
  }

  const canPrev = calYear > todayYear || (calYear === todayYear && calMonth > todayMonth)

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-gray-400 text-sm">← Volver</button>
          </div>
        </header>
        <div className="aspect-[21/9] max-h-56 bg-gray-100 animate-pulse" />
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4 animate-pulse">
          <div className="h-6 bg-gray-100 rounded w-1/2" />
          <div className="h-4 bg-gray-100 rounded w-1/3" />
        </div>
      </div>
    )
  }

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

  const serviciosActivos = (clinica.servicios ?? []).filter(s => s.activo)
  const precioDesde = serviciosActivos.length > 0
    ? Math.min(...serviciosActivos.map(s => s.precio))
    : null

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>{clinica.nombre} — Reserva cita online | VetBook</title>
        <meta name="description" content={
          clinica.descripcion
            ? `${clinica.descripcion} Reserva cita online en ${clinica.ciudad}.`
            : `Reserva cita online en ${clinica.nombre}${clinica.ciudad ? `, ${clinica.ciudad}` : ''}. Rápido, sin llamadas.`
        } />
        <meta property="og:title" content={`${clinica.nombre} — Reserva cita online`} />
        <meta property="og:description" content={`Servicios veterinarios${precioDesde ? ` desde ${precioDesde}€` : ''} · Reserva en 2 minutos`} />
        {clinica.foto_url && <meta property="og:image" content={clinica.foto_url} />}
        <link rel="canonical" href={`https://vetbook-two.vercel.app/c/${clinica.slug}`} />
      </Helmet>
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
        {clinica.foto_url ? (
          <img src={clinica.foto_url} alt={clinica.nombre} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl bg-green-50">🐾</div>
        )}
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Info header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight mb-1">{clinica.nombre}</h1>
            {clinica.direccion && <p className="text-sm text-gray-400 mb-1">{clinica.direccion}</p>}
            {clinica.telefono && <p className="text-sm text-gray-400 mb-1">{clinica.telefono}</p>}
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
        {serviciosActivos.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Servicios disponibles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {serviciosActivos.map(s => (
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
        )}

        {/* Disponibilidad — Calendario */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
            Próxima disponibilidad
          </h2>

          {availableDates.size === 0 ? (
            <div className="text-center py-8 text-sm text-text-secondary">
              <p>No hay huecos disponibles.</p>
              {clinica.telefono && (
                <p className="mt-1">Llama al <span className="font-medium text-primary">{clinica.telefono}</span></p>
              )}
            </div>
          ) : (
            <div className="border border-border rounded-2xl overflow-hidden">
              {/* Navegación de mes */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gray-50/60">
                <button
                  onClick={prevMonth}
                  disabled={!canPrev}
                  className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors text-sm ${
                    canPrev
                      ? 'hover:bg-gray-100 text-gray-600'
                      : 'text-gray-200 cursor-default'
                  }`}
                >
                  ‹
                </button>
                <span className="text-sm font-semibold text-gray-900">
                  {MESES[calMonth]} {calYear}
                </span>
                <button
                  onClick={nextMonth}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition-colors text-sm"
                >
                  ›
                </button>
              </div>

              {/* Grid de días */}
              <div className="p-3">
                {/* Cabecera días semana */}
                <div className="grid grid-cols-7 mb-1">
                  {DIAS_CAL.map(d => (
                    <div key={d} className="text-center text-[11px] font-semibold text-gray-400 py-1">
                      {d}
                    </div>
                  ))}
                </div>

                {/* Días del mes */}
                <div className="grid grid-cols-7 gap-y-1">
                  {grid.map((day, i) => {
                    if (!day) return <div key={i} />
                    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    const isPast = dateStr < todayStr
                    const hasSlots = availableDates.has(dateStr)
                    const isSelected = selectedDate === dateStr
                    const isToday = dateStr === todayStr

                    return (
                      <button
                        key={i}
                        onClick={() => hasSlots && !isPast && setSelectedDate(dateStr)}
                        disabled={isPast || !hasSlots}
                        className={`
                          relative flex flex-col items-center justify-center h-10 rounded-xl text-sm font-medium transition-all
                          ${isSelected
                            ? 'bg-primary text-white shadow-sm'
                            : hasSlots && !isPast
                              ? 'hover:bg-green-50 hover:text-primary text-gray-800 cursor-pointer'
                              : 'text-gray-300 cursor-default'
                          }
                          ${isToday && !isSelected ? 'font-bold' : ''}
                        `}
                      >
                        <span>{day}</span>
                        {hasSlots && !isPast && (
                          <span className={`absolute bottom-1 w-1 h-1 rounded-full ${
                            isSelected ? 'bg-white/70' : 'bg-primary'
                          }`} />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Horas del día seleccionado */}
              {selectedDate && slotsDelDia.length > 0 && (
                <div className="border-t border-border px-4 py-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 capitalize">
                    {fmtDiaLargo(selectedDate)}
                    <span className="normal-case font-normal ml-2 text-gray-400">
                      · {slotsDelDia.length} huecos
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {slotsDelDia.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => navigate(`/c/${slug}/reservar?slot=${slot.id}`)}
                        className="px-3 py-1.5 text-sm font-medium rounded-btn border border-border bg-white hover:bg-primary hover:text-white hover:border-primary transition-all"
                      >
                        {slot.hora_inicio.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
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
