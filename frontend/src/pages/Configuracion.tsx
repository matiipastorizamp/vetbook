import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  updateClinica,
  createServicio, updateServicio, deleteServicio,
  getSlotsByClinica, createSlotsBulk, deleteSlot,
} from '../lib/services'
import { mockClinics } from '../data/mock'
import { Button, Card, Input, Modal, BottomNav } from '../components/ui'
import type { Clinica, Servicio, Slot } from '../types'

type Tab = 'perfil' | 'servicios' | 'disponibilidad'

function generateTimes(start: string, end: string, interval: number): string[] {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const times: string[] = []
  let cur = sh * 60 + sm
  const endMin = eh * 60 + em
  while (cur < endMin) {
    times.push(`${String(Math.floor(cur / 60)).padStart(2, '0')}:${String(cur % 60).padStart(2, '0')}`)
    cur += interval
  }
  return times
}

type SlotModalMode = 'dia' | 'recurrente'

const DIAS_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'] // índice = getDay()
const DIAS_ORDER = [1, 2, 3, 4, 5, 6, 0] // L M X J V S D

function generateRecurrentSlots(
  diasSemana: number[],
  mañanaInicio: string, mañanaFin: string,
  tardeInicio: string | null, tardeFin: string | null,
  intervalo: number, semanas: number
): { fecha: string; hora_inicio: string }[] {
  const result: { fecha: string; hora_inicio: string }[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let i = 0; i < semanas * 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (!diasSemana.includes(d.getDay())) continue
    const fecha = d.toISOString().split('T')[0]
    generateTimes(mañanaInicio, mañanaFin, intervalo).forEach(hora =>
      result.push({ fecha, hora_inicio: hora })
    )
    if (tardeInicio && tardeFin) {
      generateTimes(tardeInicio, tardeFin, intervalo).forEach(hora =>
        result.push({ fecha, hora_inicio: hora })
      )
    }
  }
  return result
}

function fmtFechaLarga(dateStr: string) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

export function Configuracion() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { clinica: clinicaAuth, refreshClinica } = useAuth()

  const isDemo = !clinicaAuth
  const clinicaData: Clinica = clinicaAuth ?? mockClinics[0]

  // Perfil
  const [nombre, setNombre] = useState(clinicaData.nombre)
  const [telefono, setTelefono] = useState(clinicaData.telefono ?? '')
  const [direccion, setDireccion] = useState(clinicaData.direccion ?? '')
  const [ciudad, setCiudad] = useState(clinicaData.ciudad ?? '')
  const [descripcion, setDescripcion] = useState(clinicaData.descripcion ?? '')
  const [savedPerfil, setSavedPerfil] = useState(false)
  const [savingPerfil, setSavingPerfil] = useState(false)

  // Servicios
  const [servicios, setServicios] = useState<Servicio[]>(clinicaData.servicios ?? [])
  const [modalSvc, setModalSvc] = useState<Servicio | 'new' | null>(null)
  const [svcNombre, setSvcNombre] = useState('')
  const [svcPrecio, setSvcPrecio] = useState('')
  const [svcDuracion, setSvcDuracion] = useState('30')
  const [savingSvc, setSavingSvc] = useState(false)

  // Slots
  const [slots, setSlots] = useState<Slot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(true)
  const [modalSlots, setModalSlots] = useState(false)
  const [slotMode, setSlotMode] = useState<SlotModalMode>('recurrente')
  // Modo día específico
  const [slotFecha, setSlotFecha] = useState('')
  const [slotInicio, setSlotInicio] = useState('09:00')
  const [slotFin, setSlotFin] = useState('14:00')
  // Modo recurrente
  const [diasSemana, setDiasSemana] = useState<number[]>([1, 2, 3, 4, 5])
  const [mañanaInicio, setMañanaInicio] = useState('09:00')
  const [mañanaFin, setMañanaFin] = useState('14:00')
  const [tardeActiva, setTardeActiva] = useState(false)
  const [tardeInicio, setTardeInicio] = useState('16:00')
  const [tardeFin, setTardeFin] = useState('19:30')
  const [semanas, setSemanas] = useState(2)
  // Compartido
  const [slotIntervalo, setSlotIntervalo] = useState(30)
  const [savingSlots, setSavingSlots] = useState(false)

  const initialTab = (searchParams.get('tab') as Tab) ?? 'perfil'
  const [tab, setTab] = useState<Tab>(initialTab)

  // Refresh form when auth clinica loads
  useEffect(() => {
    setNombre(clinicaData.nombre)
    setTelefono(clinicaData.telefono ?? '')
    setDireccion(clinicaData.direccion ?? '')
    setCiudad(clinicaData.ciudad ?? '')
    setDescripcion(clinicaData.descripcion ?? '')
    setServicios(clinicaData.servicios ?? [])
  }, [clinicaAuth])

  // Load real slots from DB
  useEffect(() => {
    if (isDemo) { setLoadingSlots(false); return }
    getSlotsByClinica(clinicaData.id)
      .then(setSlots)
      .catch(console.error)
      .finally(() => setLoadingSlots(false))
  }, [clinicaData.id, isDemo])

  // ---- Perfil ----
  async function guardarPerfil() {
    setSavingPerfil(true)
    try {
      if (!isDemo) {
        await updateClinica(clinicaData.id, { nombre, telefono, direccion, ciudad, descripcion })
        await refreshClinica()
      }
      setSavedPerfil(true)
      setTimeout(() => setSavedPerfil(false), 2000)
    } catch (e) {
      console.error(e)
    } finally {
      setSavingPerfil(false)
    }
  }

  // ---- Servicios ----
  function abrirNuevo() {
    setSvcNombre(''); setSvcPrecio(''); setSvcDuracion('30')
    setModalSvc('new')
  }
  function abrirEditar(s: Servicio) {
    setSvcNombre(s.nombre); setSvcPrecio(String(s.precio)); setSvcDuracion(String(s.duracion_min))
    setModalSvc(s)
  }
  async function guardarServicio() {
    if (!svcNombre.trim() || !svcPrecio || !svcDuracion) return
    setSavingSvc(true)
    try {
      if (isDemo) {
        if (modalSvc === 'new') {
          setServicios(p => [...p, {
            id: `s-${Date.now()}`, clinica_id: clinicaData.id,
            nombre: svcNombre.trim(), precio: Number(svcPrecio),
            duracion_min: Number(svcDuracion), activo: true,
          }])
        } else if (modalSvc) {
          setServicios(p => p.map(s => s.id === (modalSvc as Servicio).id
            ? { ...s, nombre: svcNombre.trim(), precio: Number(svcPrecio), duracion_min: Number(svcDuracion) }
            : s
          ))
        }
      } else {
        if (modalSvc === 'new') {
          const nuevo = await createServicio({
            clinica_id: clinicaData.id,
            nombre: svcNombre.trim(),
            precio: Number(svcPrecio),
            duracion_min: Number(svcDuracion),
          })
          setServicios(p => [...p, nuevo])
        } else if (modalSvc) {
          const actualizado = await updateServicio((modalSvc as Servicio).id, {
            nombre: svcNombre.trim(),
            precio: Number(svcPrecio),
            duracion_min: Number(svcDuracion),
          })
          setServicios(p => p.map(s => s.id === actualizado.id ? actualizado : s))
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSavingSvc(false)
      setModalSvc(null)
    }
  }
  async function toggleSvc(svc: Servicio) {
    if (isDemo) {
      setServicios(p => p.map(s => s.id === svc.id ? { ...s, activo: !s.activo } : s))
      return
    }
    try {
      const actualizado = await updateServicio(svc.id, { activo: !svc.activo })
      setServicios(p => p.map(s => s.id === actualizado.id ? actualizado : s))
    } catch (e) {
      console.error(e)
    }
  }
  async function eliminarSvc(id: string) {
    if (isDemo) {
      setServicios(p => p.filter(s => s.id !== id))
      return
    }
    try {
      await deleteServicio(id)
      setServicios(p => p.map(s => s.id === id ? { ...s, activo: false } : s))
    } catch (e) {
      console.error(e)
    }
  }

  // ---- Slots ----
  async function generarSlots() {
    let payload: { fecha: string; hora_inicio: string }[] = []

    if (slotMode === 'dia') {
      if (!slotFecha) return
      payload = generateTimes(slotInicio, slotFin, slotIntervalo).map(hora => ({
        fecha: slotFecha, hora_inicio: hora,
      }))
    } else {
      if (diasSemana.length === 0) return
      payload = generateRecurrentSlots(
        diasSemana, mañanaInicio, mañanaFin,
        tardeActiva ? tardeInicio : null,
        tardeActiva ? tardeFin : null,
        slotIntervalo, semanas
      )
    }

    if (payload.length === 0) return
    setSavingSlots(true)
    try {
      if (isDemo) {
        const nuevo: Slot[] = payload.map(({ fecha, hora_inicio }) => ({
          id: `slot-${fecha}-${hora_inicio}`, clinica_id: clinicaData.id,
          fecha, hora_inicio, disponible: true,
        }))
        setSlots(p => {
          const existentes = new Set(p.map(s => `${s.fecha}-${s.hora_inicio}`))
          const frescos = nuevo.filter(s => !existentes.has(`${s.fecha}-${s.hora_inicio}`))
          return [...p, ...frescos].sort((a, b) =>
            a.fecha.localeCompare(b.fecha) || a.hora_inicio.localeCompare(b.hora_inicio)
          )
        })
      } else {
        await createSlotsBulk(clinicaData.id, payload)
        const actualizados = await getSlotsByClinica(clinicaData.id)
        setSlots(actualizados)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSavingSlots(false)
      setModalSlots(false)
    }
  }

  async function handleEliminarSlot(id: string) {
    if (isDemo) {
      setSlots(p => p.filter(s => s.id !== id))
      return
    }
    try {
      await deleteSlot(id)
      setSlots(p => p.filter(s => s.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  const slotsByDate = slots.reduce<Record<string, Slot[]>>((acc, s) => {
    if (!acc[s.fecha]) acc[s.fecha] = []
    acc[s.fecha].push(s)
    return acc
  }, {})

  const huecoEstimados = useMemo(() => {
    if (slotMode === 'dia') {
      if (!slotFecha) return 0
      const min = (Number(slotFin.split(':')[0]) * 60 + Number(slotFin.split(':')[1]))
               - (Number(slotInicio.split(':')[0]) * 60 + Number(slotInicio.split(':')[1]))
      return min > 0 ? Math.floor(min / slotIntervalo) : 0
    }
    if (diasSemana.length === 0) return 0
    return generateRecurrentSlots(
      diasSemana, mañanaInicio, mañanaFin,
      tardeActiva ? tardeInicio : null,
      tardeActiva ? tardeFin : null,
      slotIntervalo, semanas
    ).length
  }, [slotMode, slotFecha, slotInicio, slotFin, slotIntervalo, diasSemana, mañanaInicio, mañanaFin, tardeActiva, tardeInicio, tardeFin, semanas])

  return (
    <div className="min-h-screen bg-white overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs">🐾</div>
            <span className="font-bold text-gray-900 text-sm">
              Configuración {isDemo && <span className="text-amber-500 font-normal text-xs">· DEMO</span>}
            </span>
          </div>
          <button
            onClick={() => navigate(`/c/${clinicaData.slug}`)}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Ver página →
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">

        <div>
          <p className="text-xl font-bold text-gray-900 tracking-tight">{clinicaData.nombre}</p>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">vetbook.es/c/{clinicaData.slug}</p>
        </div>

        {/* Tabs */}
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

        {/* ---- TAB PERFIL ---- */}
        {tab === 'perfil' && (
          <Card className="p-4">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-4">
              Información de la clínica
            </p>
            <div className="space-y-3">
              <Input label="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} />
              <Input label="Teléfono" value={telefono} onChange={e => setTelefono(e.target.value)} />
              <Input label="Dirección" value={direccion} onChange={e => setDireccion(e.target.value)} />
              <Input label="Ciudad" value={ciudad} onChange={e => setCiudad(e.target.value)} />
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Descripción</label>
                <textarea
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2.5 text-sm border border-border rounded-btn focus:outline-none focus:border-primary resize-none"
                  placeholder="Describe tu clínica..."
                />
              </div>
            </div>
            <Button
              className="w-full mt-4"
              loading={savingPerfil}
              onClick={guardarPerfil}
            >
              {savedPerfil ? '✓ Cambios guardados' : 'Guardar cambios'}
            </Button>
          </Card>
        )}

        {/* ---- TAB SERVICIOS ---- */}
        {tab === 'servicios' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                {servicios.filter(s => s.activo).length} activos · {servicios.length} total
              </p>
              <Button size="sm" onClick={abrirNuevo}>+ Nuevo servicio</Button>
            </div>

            {servicios.map(s => (
              <Card key={s.id} className="p-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleSvc(s)}
                    className={`w-10 h-6 rounded-full transition-colors flex-shrink-0 relative ${
                      s.activo ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${
                      s.activo ? 'left-5' : 'left-1'
                    }`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm truncate ${
                      s.activo ? 'text-text-primary' : 'text-text-secondary line-through'
                    }`}>
                      {s.nombre}
                    </p>
                    <p className="text-xs text-text-secondary">{s.duracion_min} min · {s.precio}€</p>
                  </div>
                  <div className="flex gap-3 flex-shrink-0">
                    <button
                      onClick={() => abrirEditar(s)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => eliminarSvc(s.id)}
                      className="text-xs font-semibold text-red-400 hover:text-red-600"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </Card>
            ))}

            {servicios.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-3xl mb-3">💊</p>
                <p className="font-semibold text-text-primary mb-1">Sin servicios</p>
                <p className="text-sm text-text-secondary mb-4">Añade servicios para que los clientes puedan reservar.</p>
                <Button size="sm" onClick={abrirNuevo}>Añadir primer servicio</Button>
              </Card>
            )}
          </div>
        )}

        {/* ---- TAB DISPONIBILIDAD ---- */}
        {tab === 'disponibilidad' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                {loadingSlots ? '...' : `${slots.filter(s => s.disponible).length} huecos libres`}
              </p>
              <Button size="sm" onClick={() => setModalSlots(true)}>+ Añadir huecos</Button>
            </div>

            {loadingSlots ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : slots.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-3xl mb-3">📅</p>
                <p className="font-semibold text-text-primary mb-1">Sin disponibilidad configurada</p>
                <p className="text-sm text-text-secondary mb-4">
                  Añade huecos para que los clientes puedan reservar online.
                </p>
                <Button size="sm" onClick={() => setModalSlots(true)}>Añadir primeros huecos</Button>
              </Card>
            ) : (
              Object.entries(slotsByDate)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([fecha, daySlots]) => (
                  <Card key={fecha} className="p-4">
                    <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3 capitalize">
                      {fmtFechaLarga(fecha)}
                      <span className="normal-case font-normal ml-2 text-text-secondary/70">
                        · {daySlots.length} hueco{daySlots.length !== 1 ? 's' : ''}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {daySlots.map(slot => (
                        <div
                          key={slot.id}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-btn border ${
                            slot.disponible ? 'border-border bg-gray-50' : 'border-gray-100 bg-gray-50/50 opacity-50'
                          }`}
                        >
                          <span className="text-xs font-medium text-text-primary">{slot.hora_inicio.slice(0, 5)}</span>
                          {slot.disponible && (
                            <button
                              onClick={() => handleEliminarSlot(slot.id)}
                              className="text-red-400 hover:text-red-600 text-sm leading-none font-bold"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                ))
            )}
          </div>
        )}
      </div>

      <BottomNav active="config" />

      {/* Modal: Servicio */}
      <Modal
        open={!!modalSvc}
        title={modalSvc === 'new' ? 'Nuevo servicio' : 'Editar servicio'}
        confirmLabel={savingSvc ? 'Guardando...' : 'Guardar'}
        onClose={() => !savingSvc && setModalSvc(null)}
        onConfirm={guardarServicio}
      >
        <div className="space-y-3">
          <Input
            label="Nombre del servicio"
            value={svcNombre}
            onChange={e => setSvcNombre(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Precio (€)"
              type="number"
              value={svcPrecio}
              onChange={e => setSvcPrecio(e.target.value)}
            />
            <Input
              label="Duración (min)"
              type="number"
              value={svcDuracion}
              onChange={e => setSvcDuracion(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Slots */}
      <Modal
        open={modalSlots}
        title="Añadir huecos de disponibilidad"
        confirmLabel={savingSlots ? 'Guardando...' : `Generar ${huecoEstimados > 0 ? huecoEstimados : ''} huecos`}
        onClose={() => !savingSlots && setModalSlots(false)}
        onConfirm={generarSlots}
      >
        <div className="space-y-4">

          {/* Toggle de modo */}
          <div className="flex border border-border rounded-lg p-0.5">
            {(['recurrente', 'dia'] as SlotModalMode[]).map(m => (
              <button
                key={m}
                onClick={() => setSlotMode(m)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  slotMode === m ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {m === 'recurrente' ? '📅 Semanas recurrentes' : '🗓 Día específico'}
              </button>
            ))}
          </div>

          {/* Modo: Día específico */}
          {slotMode === 'dia' && (
            <>
              <Input label="Fecha" type="date" value={slotFecha} onChange={e => setSlotFecha(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Desde" type="time" value={slotInicio} onChange={e => setSlotInicio(e.target.value)} />
                <Input label="Hasta" type="time" value={slotFin} onChange={e => setSlotFin(e.target.value)} />
              </div>
            </>
          )}

          {/* Modo: Semanas recurrentes */}
          {slotMode === 'recurrente' && (
            <>
              {/* Días de la semana */}
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-2">Días de la semana</label>
                <div className="flex gap-1.5">
                  {DIAS_ORDER.map(dow => (
                    <button
                      key={dow}
                      onClick={() => setDiasSemana(p =>
                        p.includes(dow) ? p.filter(d => d !== dow) : [...p, dow]
                      )}
                      className={`flex-1 py-2 text-xs font-bold rounded-btn border transition-colors ${
                        diasSemana.includes(dow)
                          ? 'bg-primary text-white border-primary'
                          : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                      }`}
                    >
                      {DIAS_LABELS[dow]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mañana */}
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-2">Mañana</label>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Desde" type="time" value={mañanaInicio} onChange={e => setMañanaInicio(e.target.value)} />
                  <Input label="Hasta" type="time" value={mañanaFin} onChange={e => setMañanaFin(e.target.value)} />
                </div>
              </div>

              {/* Tarde (toggle) */}
              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-text-secondary">Tarde</label>
                  <button
                    onClick={() => setTardeActiva(p => !p)}
                    className={`w-9 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                      tardeActiva ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${
                      tardeActiva ? 'left-4' : 'left-0.5'
                    }`} />
                  </button>
                </div>
                {tardeActiva && (
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Desde" type="time" value={tardeInicio} onChange={e => setTardeInicio(e.target.value)} />
                    <Input label="Hasta" type="time" value={tardeFin} onChange={e => setTardeFin(e.target.value)} />
                  </div>
                )}
              </div>

              {/* Semanas */}
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-2">Semanas a generar</label>
                <div className="flex gap-1.5">
                  {[1, 2, 4, 8].map(s => (
                    <button
                      key={s}
                      onClick={() => setSemanas(s)}
                      className={`flex-1 py-2 text-xs font-semibold rounded-btn border transition-colors ${
                        semanas === s
                          ? 'bg-primary text-white border-primary'
                          : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                      }`}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Intervalo — compartido */}
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-2">Intervalo entre citas</label>
            <div className="flex gap-1.5">
              {[15, 20, 30, 45, 60].map(min => (
                <button
                  key={min}
                  onClick={() => setSlotIntervalo(min)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-btn border transition-colors ${
                    slotIntervalo === min
                      ? 'bg-primary text-white border-primary'
                      : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>

          {huecoEstimados > 0 && (
            <p className="text-xs text-primary bg-accent/60 px-3 py-2 rounded-btn font-medium">
              ✓ Se generarán {huecoEstimados} huecos de {slotIntervalo} minutos
              {slotMode === 'recurrente' && ` en ${semanas} semana${semanas > 1 ? 's' : ''}`}
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}
