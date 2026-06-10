import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockMascotas, mockCitas, mockOwner, mockClinics } from '../data/mock'
import { Badge, EmptyState, BottomNav, Modal, Input } from '../components/ui'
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

const CLINICA_SLUG = mockClinics[0]?.slug ?? 'can-pep'

export function MisMascotas() {
  const navigate = useNavigate()
  const [mascotas, setMascotas] = useState<Mascota[]>(mockMascotas)
  const [expandida, setExpandida] = useState<string | null>(mascotas[0]?.id ?? null)

  // Modal agregar mascota
  const [modalAgregar, setModalAgregar] = useState(false)
  const [nuevaNombre, setNuevaNombre] = useState('')
  const [nuevaEspecie, setNuevaEspecie] = useState<'Perro' | 'Gato' | 'Otro'>('Perro')
  const [nuevaRaza, setNuevaRaza] = useState('')
  const [nuevaFecha, setNuevaFecha] = useState('')
  const [nuevaFoto, setNuevaFoto] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const citasPorMascota = (mascotaId: string) =>
    mockCitas.filter(c => c.mascota_id === mascotaId)

  function abrirModal() {
    setNuevaNombre(''); setNuevaRaza(''); setNuevaFecha('')
    setNuevaEspecie('Perro'); setNuevaFoto(null)
    setModalAgregar(true)
  }

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setNuevaFoto(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  function agregarMascota() {
    if (!nuevaNombre.trim() || !nuevaFecha) return
    const nueva: Mascota = {
      id: `m-${Date.now()}`,
      owner_id: 'owner-1',
      nombre: nuevaNombre.trim(),
      especie: nuevaEspecie,
      raza: nuevaRaza.trim() || nuevaEspecie,
      fecha_nacimiento: nuevaFecha,
      notas: '',
      foto_url: nuevaFoto ?? undefined,
    }
    setMascotas(prev => [...prev, nueva])
    setExpandida(nueva.id)
    setModalAgregar(false)
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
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
          <button
            onClick={abrirModal}
            className="text-xs font-semibold text-primary border border-primary/20 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
          >
            + Agregar
          </button>
        </div>

        {mascotas.length === 0 ? (
          <EmptyState
            icon="🐾"
            title="Aún no tienes mascotas"
            description="Agrega tu primera mascota para empezar a reservar citas."
            ctaLabel="Agregar mascota"
            onCta={abrirModal}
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
                  {/* Avatar: foto o emoji */}
                  {mascota.foto_url ? (
                    <img
                      src={mascota.foto_url}
                      alt={mascota.nombre}
                      className="w-11 h-11 rounded-xl object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-2xl flex-shrink-0">
                      {especieEmoji(mascota.especie)}
                    </div>
                  )}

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

                {/* Badges */}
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
                      onClick={() => navigate(`/c/${CLINICA_SLUG}/reservar`)}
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

      {/* Modal: Agregar mascota */}
      <Modal
        open={modalAgregar}
        title="Agregar mascota"
        confirmLabel="Agregar"
        onClose={() => setModalAgregar(false)}
        onConfirm={agregarMascota}
      >
        <div className="space-y-3">

          {/* Foto */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2">Foto (opcional)</label>
            <div className="flex items-center gap-3">
              <div
                className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary transition-colors flex-shrink-0"
                onClick={() => fileRef.current?.click()}
              >
                {nuevaFoto ? (
                  <img src={nuevaFoto} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">{especieEmoji(nuevaEspecie)}</span>
                )}
              </div>
              <div className="flex-1">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-2 text-xs font-semibold text-primary border border-primary/20 rounded-lg hover:bg-green-50 transition-colors"
                >
                  {nuevaFoto ? 'Cambiar foto' : 'Subir foto'}
                </button>
                {nuevaFoto && (
                  <button
                    type="button"
                    onClick={() => setNuevaFoto(null)}
                    className="w-full py-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors mt-1"
                  >
                    Quitar foto
                  </button>
                )}
                <p className="text-[10px] text-gray-400 mt-1">JPG o PNG · máx. 5MB</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFotoChange}
              />
            </div>
          </div>

          <Input
            label="Nombre de la mascota"
            value={nuevaNombre}
            onChange={e => setNuevaNombre(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2">Especie</label>
            <div className="flex gap-2">
              {(['Perro', 'Gato', 'Otro'] as const).map(esp => (
                <button
                  key={esp}
                  type="button"
                  onClick={() => setNuevaEspecie(esp)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                    nuevaEspecie === esp
                      ? 'bg-primary text-white border-primary'
                      : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary'
                  }`}
                >
                  {esp === 'Perro' ? '🐶 Perro' : esp === 'Gato' ? '🐱 Gato' : '🐾 Otro'}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Raza (opcional)"
            value={nuevaRaza}
            onChange={e => setNuevaRaza(e.target.value)}
          />
          <Input
            label="Fecha de nacimiento"
            type="date"
            value={nuevaFecha}
            onChange={e => setNuevaFecha(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  )
}
