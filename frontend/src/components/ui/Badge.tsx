type Estado = 'pendiente' | 'confirmada' | 'cancelada' | 'completada'

const estadoConfig: Record<Estado, { label: string; className: string }> = {
  pendiente: { label: 'Pendiente', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmada: { label: 'Confirmada', className: 'bg-green-50 text-green-700 border-green-200' },
  cancelada: { label: 'Cancelada', className: 'bg-red-50 text-red-600 border-red-200' },
  completada: { label: 'Completada', className: 'bg-gray-100 text-gray-600 border-gray-200' },
}

interface BadgeProps {
  estado: Estado
  className?: string
}

export function Badge({ estado, className = '' }: BadgeProps) {
  const { label, className: stateClass } = estadoConfig[estado]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stateClass} ${className}`}>
      {label}
    </span>
  )
}
