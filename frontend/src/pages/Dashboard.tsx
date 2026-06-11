import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getCitasByClinica, updateEstadoCita, getSuscripcion } from '../lib/services'
import { mockCitas, mockClinics } from '../data/mock'
import { Badge, Modal, EmptyState, BottomNav } from '../components/ui'
import type { Cita, Clinica } from '../types'
import type { Suscripcion } from '../lib/services/billing'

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
  const { clinica: clinicaAuth } = useAuth()

  // Demo fallback
  const clinicaData: Clinica = clinicaAuth ?? mockClinics[0]
  const isDemo = !clinicaAuth

  const today = new Date()
  const todayStr = fmt(today)

  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [citas, setCitas] = useState<Cita[]>([])
  const [loadingCitas, setLoadingCitas] = useState(true)
  const [citaAccion, setCitaAccion] = useState<{ cita: Cita; accion: 'confirmar' | 'cancelar' } | null>(null)
  const [linkCopiado, setLinkCopiado] = useState(false)
  const [accionLoading, setAccionLoading] = useState(false)
  const [suscripcion, setSuscripcion] = useState<Suscripcion | null | undefined>(undefined)

  const weekDays = getWeekDays()

  useEffect(() => {
    if (isDemo) {
      setCitas(mockCitas)
      setLoadingCitas(false)
      return
    }
    getCitasByClinica(clinicaData.id)
      .then(setCitas)
      .catch(console.error)
      .finally(() => setLoadingCitas(false))
    getSuscripcion(clinicaData.id)
      .then(setSuscripcion)
      .catch(() => setSuscripcion(null))
  }, [clinicaData.id, isDemo])

  const LINK_RESERVA = `vetbook.es/c/${clinicaData.slug}`

  function handleCopiarLink() {
    navigator.clipboard.writeText(`https://${LINK_RESERVA}`).catch(() => {})
    setLinkCopiado(true)
    setTimeout(() => setLinkCopiado(false), 2000)
  }

  async function handleCambiarEstado() {
    if (!citaAccion) return
    const nuevoEstado = citaAccion.accion === 'confirmar' ? 'confirmada' : 'cancelada'
    setAccionLoading(true)
    try {
      if (isDemo) {
        setCitas(prev =>
          prev.map(c => c.id === citaAccion.cita.id ? { ...c, estado: nuevoEstado } : c)
        )
      } else {
        await updateEstadoCita(citaAccion.cita.id, nuevoEstado, citaAccion.cita.slot_id)
        setCitas(prev =>
          prev.map(c => c.id === citaAccion.cita.id ? { ...c, estado: nuevoEstado } : c)
        )
      }
    } catch (e) {
      console.error(e)
    } finally {
      setAccionLoading(false)
      setCitaAccion(null)
    }
  }

  const citasDelDia = citas.filter(c => c.slot?.fecha === selectedDate)
  const citasHoy = citas.filter(c => c.slot?.fecha === todayStr)
  const pendientes = citas.filter(c => c.estado === 'pendiente').length
  const confirmadas = citas.filter(c => c.estado === 'confirmada').length

  const proxCita = citas.find(
    c => c.slot?.fecha && c.slot.fecha >= todayStr && (c.estado === 'pendiente' || c.estado === 'confirmada')
  )

  const nombreCorto = clinicaData.nombre.split(' ').slice(-2).join(' ')

  return (
    <div className="min-h-screen bg-white overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs">🐾</div>
            <div>
              <p className="text-[10px] text-gray-400 leading-none font-medium">
                Panel {isDemo && <span className="text-amber-500">· DEMO</span>}
              </p>
              <p className="font-bold text-gray-900 text-sm leading-tight">{clinicaData.nombre}</p>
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

        {/* Banner plan */}
        {!isDemo && suscripcion !== undefined && (suscripcion === null || suscripcion.estado === 'canceled' || suscripcion.estado === 'past_due' || suscripcion.estado === 'unpaid') && (
          <div className={`rounded-xl px-4 py-3 flex items-center justify-between gap-3 ${
            suscripcion?.estado === 'past_due' || suscripcion?.estado === 'unpaid'
              ? 'bg-red-50 border border-red-100'
              : 'bg-amber-50 border border-amber-100'
          }`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base flex-shrink-0">
                {suscripcion?.estado === 'past_due' || suscripcion?.estado === 'unpaid' ? '⚠️' : '🔓'}
              </span>
              <p className="text-xs font-medium text-gray-700 truncate">
                {suscripcion?.estado === 'past_due' || suscripcion?.estado === 'unpaid'
                  ? 'Pago pendiente — tus reservas podrían pausarse'
                  : 'Activa tu plan para seguir recibiendo reservas'}
              </p>
            </div>
            <button
              onClick={() => navigate('/precios')}
              className="text-xs font-bold text-primary border border-primary/20 bg-white px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white transition-colors flex-shrink-0"
            >
              Ver plan →
            </button>
          </div>
        )}
        {!isDemo && suscripcion?.estado === 'trialing' && suscripcion.trial_end && (
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-green-800">
              ✓ Prueba gratuita activa — finaliza el {new Date(suscripcion.trial_end).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
            </p>
            <button
              onClick={() => navigate('/precios')}
              className="text-xs text-green-700 font-semibold hover:underline flex-shrink-0"
            >
              Ver plan
            </button>
          </div>
        )}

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
          <div className="bg-white rounded-2xl border-t border-r border-b border-gray-100 shadow-sm p-4" style={{ borderLeft: '3px solid #1D9E75' }}>
            <p className="text-3xl font-bold text-gray-900">{loadingCitas ? '—' : citasHoy.length}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Hoy</p>
          </div>
          <div className="bg-white rounded-2xl border-t border-r border-b border-gray-100 shadow-sm p-4" style={{ borderLeft: '3px solid #FBBF24' }}>
            <p className="text-3xl font-bold text-gray-900">{loadingCitas ? '—' : pendientes}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Pendientes</p>
          </div>
          <div className="bg-white rounded-2xl border-t border-r border-b border-gray-100 shadow-sm p-4" style={{ borderLeft: '3px solid #1D9E75' }}>
            <p className="text-3xl font-bold text-gray-900">{loadingCitas ? '—' : confirmadas}</p>
            <p className="text-xs font-semibold text-gray-400 mt-1">Confirmadas</p>
          </div>
        </div>

        {/* Hero — próxima cita */}
        {!loadingCitas && proxCita && (
          <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: '#1D9E75' }}>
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
                      ? 'shadow-sm'
                      : 'bg-white border border-gray-100 hover:border-gray-200'
                  }`}
                  style={isSelected ? { background: '#1D9E75' } : {}}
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

          {loadingCitas ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 animate-pulse">
                  <div className="flex gap-3">
                    <div className="w-1 h-12 bg-gray-100 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-100 rounded w-1/3" />
                      <div className="h-3 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : citasDelDia.length === 0 ? (
            <EmptyState
              icon="📅"
              title="Sin citas este día"
              description="No hay citas programadas. Los clientes pueden reservar desde tu link público."
            />
          ) : (
            citasDelDia.map(cita => (
              <div key={cita.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center flex-shrink-0 pt-1">
                    <div className={`w-1 h-12 rounded-full ${ESTADO_BAR[cita.estado] ?? 'bg-gray-200'}`} />
                  </div>
                  <div className="text-center min-w-[48px] flex-shrink-0">
                    <p className="text-base font-bold text-primary leading-none">
                      {cita.slot?.hora_inicio?.slice(0, 5)}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {cita.servicio?.duracion_min}min
                    </p>
                  </div>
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
        onClose={() => !accionLoading && setCitaAccion(null)}
        onConfirm={handleCambiarEstado}
      >
        {citaAccion?.accion === 'confirmar'
          ? `¿Confirmas la cita de ${citaAccion.cita.mascota?.nombre} a las ${citaAccion.cita.slot?.hora_inicio}?`
          : `¿Cancelas la cita de ${citaAccion?.cita.mascota?.nombre} a las ${citaAccion?.cita.slot?.hora_inicio}?`}
      </Modal>
    </div>
  )
}
