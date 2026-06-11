import { useNavigate } from 'react-router-dom'
import type { Clinica } from '../types'

interface ClinicaCardProps {
  clinica: Clinica
}

export function ClinicaCard({ clinica }: ClinicaCardProps) {
  const navigate = useNavigate()

  return (
    <div
      className="group bg-white rounded-card border border-border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer overflow-hidden"
      onClick={() => navigate(`/c/${clinica.slug}`)}
    >
      {/* Imagen */}
      <div className="aspect-[16/9] overflow-hidden bg-gray-100 relative">
        <img
          src={clinica.foto_url ?? undefined}
          alt={clinica.nombre}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {/* Rating badge */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1 shadow-sm">
          <span className="text-amber-400 text-xs">★</span>
          <span className="text-xs font-semibold text-text-primary">4.8</span>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-4">
        <h3 className="font-semibold text-text-primary text-sm mb-0.5 leading-snug group-hover:text-primary transition-colors">
          {clinica.nombre}
        </h3>
        <p className="text-xs text-text-secondary mb-3 flex items-center gap-1">
          <span className="text-[10px]">📍</span>
          {clinica.ciudad} · {clinica.direccion?.split(',')[0]}
        </p>

        {/* Servicios */}
        <div className="flex flex-wrap gap-1 mb-4">
          {clinica.servicios.slice(0, 2).map(s => (
            <span key={s.id} className="text-xs bg-accent text-primary px-2 py-0.5 rounded-full font-medium">
              {s.nombre}
            </span>
          ))}
          {clinica.servicios.length > 2 && (
            <span className="text-xs text-text-secondary px-1">+{clinica.servicios.length - 2}</span>
          )}
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-secondary">
            Desde <span className="font-semibold text-text-primary">{Math.min(...clinica.servicios.map(s => s.precio))}€</span>
          </span>
          <span className="text-xs font-semibold text-primary group-hover:underline">
            Ver horarios →
          </span>
        </div>
      </div>
    </div>
  )
}
