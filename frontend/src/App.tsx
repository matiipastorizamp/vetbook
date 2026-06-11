import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { HelmetProvider } from 'react-helmet-async'
import { Home } from './pages/Home'
import { ClinicaPage } from './pages/ClinicaPage'
import { Reservar } from './pages/Reservar'
import { Dashboard } from './pages/Dashboard'
import { MisMascotas } from './pages/MisMascotas'
import { Login } from './pages/Login'
import { Onboarding } from './pages/Onboarding'
import { Configuracion } from './pages/Configuracion'
import { Precios } from './pages/Precios'

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/precios" element={<Precios />} />
            <Route path="/c/:slug" element={<ClinicaPage />} />
            <Route path="/c/:slug/reservar" element={<Reservar />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/mis-mascotas" element={<MisMascotas />} />
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/configuracion" element={<Configuracion />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  )
}
