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

type Step = 1 | 2 | 3

export function Onboarding() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [step, setStep] = useState<Step>(1)

  // Paso 1 — info básica
  const [nombre, setNombre] = useState('')
  const [slug, setSlug] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [slugError, setSlugError] = useState('')

  // Paso 2 — detalles
  const [direccion, setDireccion] = useState('')
  const [telefono, setTelefono] = useState('')
  const [descripcion, setDescripcion] = useState('')

  // Paso 3 — cuenta
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [needEmailConfirm, setNeedEmailConfirm] = useState(false)

  function handleNombreChange(value: string) {
    setNombre(value)
    setSlug(toSlug(value))
  }

  function handleSlugChange(value: string) {
    setSlug(value)
    setSlugError(/^[a-z0-9-]+$/.test(value) ? '' : 'Solo letras minúsculas, números y guiones')
  }

  async function handleSubmitCuenta(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) { setError('Email no válido'); return }
    if (password.length < 6) { setError('La contraseña debe tener mínimo 6 caracteres'); return }
    if (password !== passwordConfirm) { setError('Las contraseñas no coinciden'); return }

    setError('')
    setLoading(true)
    try {
      const { user, session } = await signUp(email, password, nombre)

      if (!session) {
        // Supabase tiene "confirm email" activado — el usuario debe verificar su email
        // Para evitar esto: Supabase Dashboard → Auth → Email → desactivar "Enable email confirmations"
        setNeedEmailConfirm(true)
        setLoading(false)
        return
      }

      if (!user) throw new Error('No se pudo crear la cuenta')

      await createClinica({
        nombre: nombre.trim(),
        slug,
        ciudad,
        direccion: direccion.trim() || undefined,
        telefono: telefono.trim() || undefined,
        descripcion: descripcion.trim() || undefined,
        owner_id: user.id,
      })

      navigate('/dashboard')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  // Pantalla post-registro (si email confirmation está activado)
  if (needEmailConfirm) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="text-6xl mb-5">✉️</div>
          <h1 className="text-xl font-bold text-text-primary mb-3">Revisa tu email</h1>
          <p className="text-sm text-text-secondary mb-6">
            Te hemos enviado un enlace de confirmación a <span className="font-medium text-text-primary">{email}</span>.
            Después de confirmar, inicia sesión para terminar de configurar tu clínica.
          </p>
          <Button className="w-full" onClick={() => navigate('/login')}>
            Ir al inicio de sesión
          </Button>
          <p className="mt-3 text-xs text-text-secondary">
            ¿No lo ves? Revisa la carpeta de spam.
          </p>
        </div>
      </div>
    )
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
          {([1, 2, 3] as Step[]).map((n) => (
            <div key={n} className="flex items-center flex-1 last:flex-none">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                step > n ? 'bg-primary text-white' : step === n ? 'bg-primary text-white' : 'bg-border text-text-secondary'
              }`}>
                {step > n ? '✓' : n}
              </div>
              {n < 3 && <div className={`h-0.5 flex-1 mx-2 ${step > n ? 'bg-primary' : 'bg-border'}`} />}
            </div>
          ))}
        </div>

        <Card className="p-6">

          {/* Paso 1: Info básica */}
          {step === 1 && (
            <form onSubmit={e => { e.preventDefault(); setStep(2) }} className="space-y-4">
              <p className="text-sm font-semibold text-text-primary mb-2">Información básica</p>

              <Input
                label="Nombre de la clínica"
                value={nombre}
                onChange={e => handleNombreChange(e.target.value)}
                autoFocus
              />

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">URL de reservas</label>
                <input
                  value={slug}
                  onChange={e => handleSlugChange(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-btn border ${slugError ? 'border-red-400' : 'border-border'} bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm`}
                  placeholder="mi-clinica"
                />
                {slugError
                  ? <p className="mt-1 text-xs text-red-500">{slugError}</p>
                  : <p className="text-xs text-text-secondary mt-1">vetbook.es/c/<span className="font-medium text-primary">{slug || 'tu-clinica'}</span></p>
                }
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Ciudad</label>
                <select
                  value={ciudad}
                  onChange={e => setCiudad(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                >
                  <option value="">Selecciona ciudad</option>
                  {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={!nombre || !slug || !ciudad || !!slugError}>
                Continuar →
              </Button>
            </form>
          )}

          {/* Paso 2: Detalles de contacto */}
          {step === 2 && (
            <form onSubmit={e => { e.preventDefault(); setStep(3) }} className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-text-primary mb-1">Detalles de contacto</p>
                <p className="text-xs text-text-secondary mb-4">Opcional — puedes completarlo después desde Configuración</p>
              </div>

              <Input label="Dirección completa" value={direccion} onChange={e => setDireccion(e.target.value)} />
              <Input label="Teléfono" value={telefono} onChange={e => setTelefono(e.target.value)} type="tel" />

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Descripción</label>
                <textarea
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  rows={3}
                  placeholder="Describe brevemente tu clínica..."
                  className="w-full px-3 py-2.5 rounded-btn border border-border bg-white text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm resize-none"
                />
              </div>

              <div className="bg-accent/40 rounded-btn p-3">
                <p className="text-xs text-text-secondary mb-1">Tu link de reservas:</p>
                <p className="text-sm font-medium text-primary">vetbook.es/c/{slug}</p>
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setStep(1)}>← Volver</Button>
                <Button type="submit" className="flex-1" size="lg">Continuar →</Button>
              </div>
            </form>
          )}

          {/* Paso 3: Crear cuenta */}
          {step === 3 && (
            <form onSubmit={handleSubmitCuenta} className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-text-primary mb-1">Crea tu cuenta</p>
                <p className="text-xs text-text-secondary mb-4">Para acceder a tu panel de gestión</p>
              </div>

              <Input
                label="Email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoFocus
              />
              <Input
                label="Contraseña (mínimo 6 caracteres)"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <Input
                label="Confirmar contraseña"
                type="password"
                value={passwordConfirm}
                onChange={e => setPasswordConfirm(e.target.value)}
              />

              {error && (
                <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-btn border border-red-100">{error}</p>
              )}

              <div className="flex gap-3">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setStep(2)}>← Volver</Button>
                <Button
                  type="submit"
                  className="flex-1"
                  size="lg"
                  loading={loading}
                  disabled={!email || !password || !passwordConfirm}
                >
                  Crear clínica
                </Button>
              </div>

              <p className="text-center text-xs text-text-secondary">
                ¿Ya tienes cuenta?{' '}
                <button type="button" onClick={() => navigate('/login')} className="text-primary hover:underline font-medium">
                  Inicia sesión
                </button>
              </p>
            </form>
          )}
        </Card>

        <p className="text-center text-xs text-text-secondary mt-4">
          Después podrás agregar servicios, fotos y horarios desde el Dashboard
        </p>
      </div>
    </div>
  )
}
