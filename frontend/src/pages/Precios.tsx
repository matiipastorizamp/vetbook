import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const FEATURES = [
  { icon: '📅', title: 'Reservas ilimitadas', desc: 'Tus clientes reservan 24/7 desde cualquier dispositivo' },
  { icon: '🔔', title: 'Notificación inmediata', desc: 'Email automático a la clínica con cada nueva reserva' },
  { icon: '🗓', title: 'Calendario visual', desc: 'Gestiona tu agenda día a día desde el panel' },
  { icon: '🔗', title: 'Link personalizado', desc: 'vetbook.es/c/tu-clinica — listo para compartir' },
  { icon: '✅', title: 'Confirma con 1 clic', desc: 'Confirma o cancela citas desde el panel en segundos' },
  { icon: '💊', title: 'Catálogo de servicios', desc: 'Precios y duración visibles para el cliente antes de reservar' },
]

const FAQ = [
  {
    q: '¿Necesito tarjeta para el período de prueba?',
    a: 'Sí, pero no se cobra nada durante los 30 días. Si cancelas antes, no se hace ningún cargo.',
  },
  {
    q: '¿Puedo cancelar cuando quiera?',
    a: 'Sí. Sin permanencia. Cancelas desde el panel de Stripe y tu cuenta se mantiene activa hasta el final del período pagado.',
  },
  {
    q: '¿Mis clientes necesitan registrarse?',
    a: 'No. Los clientes reservan solo con nombre, teléfono y nombre de su mascota. Sin cuentas ni fricción.',
  },
  {
    q: '¿Puedo gestionar varias clínicas?',
    a: 'Por ahora una cuenta = una clínica. Escríbenos a hola@vetbook.es si necesitas gestión multi-sede.',
  },
  {
    q: '¿Cómo funciona la facturación?',
    a: 'Cobro mensual recurrente vía Stripe. Recibes factura automática cada mes por email.',
  },
]

export function Precios() {
  const navigate = useNavigate()
  const { clinica, session } = useAuth()
  const [faqAbierta, setFaqAbierta] = useState<number | null>(null)

  function handleCTA() {
    if (session && clinica) {
      // Ya tiene cuenta — ir a dashboard (futuro: ir a checkout)
      navigate('/dashboard')
    } else if (session && !clinica) {
      navigate('/onboarding')
    } else {
      navigate('/onboarding')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <span className="text-xl">🐾</span>
            <span className="font-bold text-primary text-lg">VetBook</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="text-sm text-gray-500 hover:text-gray-900 font-medium"
            >
              Iniciar sesión
            </button>
            <button
              onClick={handleCTA}
              className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors"
            >
              Empezar gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-primary/10">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            30 días gratis, sin compromiso
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-5 leading-[1.1]">
            Un solo plan.<br />
            <span className="text-primary">Sin sorpresas.</span>
          </h1>
          <p className="text-gray-500 text-lg mb-10 max-w-lg mx-auto">
            Todo lo que necesitas para gestionar reservas online en tu clínica veterinaria.
          </p>

          {/* Precio */}
          <div className="inline-block bg-white border border-gray-200 rounded-2xl shadow-sm p-8 mb-8 text-left max-w-sm w-full">
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-5xl font-bold text-gray-900">49</span>
              <span className="text-2xl font-bold text-gray-400">€</span>
              <span className="text-gray-400 font-medium">/mes</span>
            </div>
            <p className="text-sm text-gray-400 mb-6">Primeros 30 días gratis</p>

            <ul className="space-y-3 mb-7">
              {FEATURES.map(f => (
                <li key={f.title} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 text-primary text-base flex-shrink-0">✓</span>
                  <div>
                    <span className="font-semibold text-gray-800">{f.title}</span>
                    <span className="text-gray-400"> — {f.desc}</span>
                  </div>
                </li>
              ))}
            </ul>

            <button
              onClick={handleCTA}
              className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 transition-colors text-sm"
            >
              Empezar prueba gratis →
            </button>
            <p className="text-xs text-gray-400 text-center mt-3">Cancela en cualquier momento</p>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-6 flex-wrap">
            {[
              { n: '4', label: 'clínicas activas' },
              { n: '200+', label: 'reservas gestionadas' },
              { n: '4.8★', label: 'valoración media' },
            ].map(({ n, label }) => (
              <div key={label} className="text-center">
                <p className="text-xl font-bold text-gray-900">{n}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center mb-10">
          Todo incluido en el plan
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(f => (
            <div key={f.title} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="text-2xl mb-3">{f.icon}</div>
              <p className="font-semibold text-gray-900 mb-1">{f.title}</p>
              <p className="text-sm text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="bg-gray-50 border-y border-gray-100 py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-10">Cómo funciona</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { n: '1', title: 'Registra tu clínica', desc: 'Crea tu cuenta en 2 minutos con el nombre, horario y servicios' },
              { n: '2', title: 'Comparte tu link', desc: 'Envía vetbook.es/c/tu-clinica por WhatsApp, Instagram o web' },
              { n: '3', title: 'Recibe reservas', desc: 'Los clientes reservan solos. Tú confirmas con un clic desde el panel' },
            ].map(step => (
              <div key={step.n} className="text-center">
                <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                  {step.n}
                </div>
                <p className="font-semibold text-gray-900 mb-2">{step.title}</p>
                <p className="text-sm text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8 max-w-lg mx-auto">
          <div className="text-amber-400 text-xl mb-4">★★★★★</div>
          <p className="text-gray-700 text-lg font-medium leading-relaxed mb-4">
            "Antes perdía 30 minutos al día gestionando citas por WhatsApp. Ahora mis clientes reservan solos y yo solo confirmo."
          </p>
          <p className="text-sm text-gray-400">— Veterinaria en Palma de Mallorca</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-2xl mx-auto px-4 pb-16">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center mb-8">Preguntas frecuentes</p>
        <div className="space-y-2">
          {FAQ.map((item, i) => (
            <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
              <button
                onClick={() => setFaqAbierta(faqAbierta === i ? null : i)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900 text-sm">{item.q}</span>
                <span className={`text-gray-400 transition-transform flex-shrink-0 ${faqAbierta === i ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>
              {faqAbierta === i && (
                <div className="px-5 pb-4">
                  <p className="text-sm text-gray-500">{item.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-primary">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            ¿Listo para modernizar tu clínica?
          </h2>
          <p className="text-white/70 mb-8">30 días gratis. Sin tarjeta hasta que decidas continuar.</p>
          <button
            onClick={handleCTA}
            className="bg-white text-primary font-bold text-base px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors inline-block"
          >
            Empezar prueba gratis →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span>🐾</span>
            <span className="font-bold text-primary">VetBook</span>
          </div>
          <p className="text-xs text-gray-400">© 2026 VetBook · Reservas online para veterinarias en España</p>
          <div className="flex gap-4 text-xs text-gray-400">
            <button onClick={() => navigate('/')}>Inicio</button>
            <button onClick={() => navigate('/login')}>Acceso clínicas</button>
          </div>
        </div>
      </footer>
    </div>
  )
}
