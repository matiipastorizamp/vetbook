import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { createClinica } from '../lib/services'
import { Button, Input, Card } from '../components/ui'

const CIUDADES = ['Palma', 'Inca', 'Manacor', 'Alcúdia', 'Sóller', 'Felanitx', 'Llucmajor', 'Calvià', 'Marratxí', 'Pollença']

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function Onboarding() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [step, setStep] = useState<1 | 2>(1)
  const [nombre, setNombre] = useState('')
  const [slug, setSlug] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [direccion, setDireccion] = useState('')
  const [telefono, setTelefono] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugError, setSlugError] = useState('')

  function handleNombreChange(value: string) {
    setNombre(value)
    setSlug(toSlug(value))
  }

  function handleSlugChange(value: string) {
    setSlug(value)
    setSlugError(
      /^[a-z0-9-]+$/.test(value) ? '' : 'Solo letras minúsculas, números y guiones'
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nombre.trim() || !slug || !ciudad) {
      setError('Nombre, slug y ciudad son obligatorios')
      return
    }
    if (slugError) return
    if (!user) { navigate('/login'); return }

    setLoading(true)
    setError('')
    try {
      await createClinica({
        nombre: nombre.trim(),
        slug,
        ciudad,
        direccion: direccion.trim() || undefined,
        telefono: telefono.trim() || undefined,
        descripcion: descripcion.trim() || undefined,
        owner_id: user.id,
      })
      navigate('/configuracion')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al crear la clínica')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <button onClick={() => navigate('/')} className="flex items-center justify-center gap-2 mx-auto mb-4">
            <span className="text-2xl">🐾</span>
            <span className="text-xl font-bold text-primary">VetBook</span>
          </button>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Registra tu clínica</h1>
          <p className="text-sm text-text-secondary">En 2 minutos tus clientes pueden reservar online</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6 max-w-xs mx-auto">
          {[1, 2].map((n) => (
            <div key={n} className="flex items-center flex-1 last:flex-none">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${step >= n ? 'bg-primary text-white' : 'bg-border text-text-secondary'}`}>
                {step > n ? '✓' : n}
              </div>
              {n < 2 && <div className={`h-0.5 flex-1 mx-2 ${step > n ? 'bg-primary' : 'bg-border'}`} />}
            </div>
          ))}
        </div>

        <Card className="p-6">
          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2) } : handleSubmit} className="space-y-4">

            {step === 1 && (
              <>
                <div>
                  <p className="text-sm font-semibold text-text-primary mb-4">Información básica</p>
                </div>

                <Input
                  label="Nombre de la clínica"
                  value={nombre}
                  onChange={e => handleNombreChange(e.target.value)}
                  autoFocus
                />

                <div className="relative">
                  <input
                    value={slug}
                    onChange={e => handleSlugChange(e.target.value)}
                    className={`peer w-full px-4 pt-6 pb-2 rounded-btn border ${slugError ? 'border-red-400' : 'border-border'} bg-white text-text-primary placeholder-transparent focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm`}
                    placeholder="slug"
                  />
                  <label className="absolute left-4 top-2 text-xs font-medium text-text-secondary pointer-events-none">
                    URL de reservas
                  </label>
                  {slugError
                    ? <p className="mt-1 text-xs text-red-500">{slugError}</p>
                    : <p className="text-xs text-text-secondary mt-1">vetbook.es/c/<span className="font-medium text-primary">{slug || 'tu-clinica'}</span></p>
                  }
                </div>

                <div className="relative">
                  <select
                    value={ciudad}
                    onChange={e => setCiudad(e.target.value)}
                    className="peer w-full px-4 pt-6 pb-2 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm appearance-none"
                  >
                    <option value="">Selecciona ciudad</option>
                    {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <label className="absolute left-4 top-2 text-xs font-medium text-text-secondary pointer-events-none">Ciudad</label>
                  <span className="absolute right-4 top-4 text-text-secondary pointer-events-none">▼</span>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={!nombre || !slug || !ciudad || !!slugError}
                >
                  Continuar →
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <p className="text-sm font-semibold text-text-primary mb-1">Detalles de contacto</p>
                  <p className="text-xs text-text-secondary mb-4">Opcional — puedes completarlo después</p>
                </div>

                <Input
                  label="Dirección completa"
                  value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                />

                <Input
                  label="Teléfono de contacto"
                  value={telefono}
                  onChange={e => setTelefono(e.target.value)}
                  type="tel"
                />

                <div className="relative">
                  <textarea
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    rows={3}
                    placeholder="Describe tu clínica brevemente..."
                    className="w-full px-4 py-3 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm resize-none"
                  />
                </div>

                {/* Preview link */}
                <div className="bg-accent/40 rounded-btn p-3">
                  <p className="text-xs text-text-secondary mb-1">Tu link de reservas será:</p>
                  <p className="text-sm font-medium text-primary">vetbook.es/c/{slug}</p>
                </div>

                {error && (
                  <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-btn">{error}</p>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setStep(1)}
                  >
                    ← Volver
                  </Button>
                  <Button type="submit" className="flex-1" size="lg" loading={loading}>
                    Crear clínica
                  </Button>
                </div>
              </>
            )}
          </form>
        </Card>

        <p className="text-center text-xs text-text-secondary mt-4">
          Después podrás agregar servicios, fotos y horarios desde el Dashboard
        </p>
      </div>
    </div>
  )
}
