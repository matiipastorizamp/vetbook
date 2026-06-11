import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button, Input } from '../components/ui'

type Modo = 'dueno' | 'clinica'

export function Login() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [modo, setModo] = useState<Modo>('dueno')
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('demo@vetbook.es')
  const [password, setPassword] = useState('demo1234')
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const DEMO_MODE = false

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!email.includes('@')) errs.email = 'Email no válido'
    if (password.length < 6) errs.password = 'Mínimo 6 caracteres'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (DEMO_MODE) {
      setLoading(true)
      await new Promise(r => setTimeout(r, 600))
      navigate(modo === 'clinica' ? '/dashboard' : '/mis-mascotas')
      return
    }
    if (!validate()) return
    setServerError('')
    setLoading(true)
    try {
      if (isRegister) {
        await signUp(email, password, email.split('@')[0])
        setServerError('✉️ Revisa tu email para confirmar tu cuenta.')
      } else {
        await signIn(email, password)
        navigate(modo === 'clinica' ? '/dashboard' : '/mis-mascotas')
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <button
            className="inline-flex items-center gap-2 mb-3"
            onClick={() => navigate('/')}
          >
            <span className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white text-lg">🐾</span>
            <span className="text-2xl font-bold text-gray-900 tracking-tight">VetBook</span>
          </button>
          <p className="text-sm text-gray-500">Reservas online para tu veterinario</p>
        </div>

        {/* Banner demo */}
        <div className="mb-5 px-4 py-3 rounded-xl bg-green-50 border border-green-100 text-center">
          <p className="text-xs font-semibold text-green-800">Modo demo — credenciales pre-rellenas</p>
          <p className="text-xs text-green-600 mt-0.5">Selecciona Dueño o Clínica y pulsa Entrar</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">

          {/* Modo toggle */}
          <div className="flex border border-gray-200 rounded-lg p-1 mb-6">
            {(['dueno', 'clinica'] as Modo[]).map(m => (
              <button
                key={m}
                onClick={() => setModo(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  modo === m
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'dueno' ? 'Dueño' : 'Clínica'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })) }}
              error={fieldErrors.email}
              autoComplete="email"
            />
            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })) }}
              error={fieldErrors.password}
              autoComplete="current-password"
            />

            {serverError && (
              <p className={`text-xs px-3 py-2 rounded-lg ${
                serverError.startsWith('✉️')
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-red-50 text-red-600'
              }`}>
                {serverError}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {isRegister ? 'Crear cuenta' : modo === 'dueno' ? 'Entrar' : 'Acceder al panel'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <button
              className="text-xs text-gray-400 hover:text-primary transition-colors"
              onClick={() => { setIsRegister(!isRegister); setServerError('') }}
            >
              {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate gratis'}
            </button>
          </div>
        </div>

        {/* Demo shortcuts */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Home', path: '/' },
            { label: 'Mascotas', path: '/mis-mascotas' },
          ].map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="text-xs text-gray-400 hover:text-primary py-2 px-3 rounded-lg border border-gray-100 bg-white hover:border-primary transition-colors"
            >
              {item.label} →
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
