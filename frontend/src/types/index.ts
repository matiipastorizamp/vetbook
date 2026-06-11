export interface Owner {
  id: string
  nombre: string
  telefono?: string | null
}

export interface Clinica {
  id: string
  nombre: string
  slug: string
  descripcion?: string | null
  direccion?: string | null
  ciudad?: string | null
  telefono?: string | null
  foto_url?: string | null
  activa: boolean
  servicios: Servicio[]
  owner_id?: string | null
}

export interface Servicio {
  id: string
  clinica_id: string
  nombre: string
  duracion_min: number
  precio: number
  activo: boolean
}

export interface Slot {
  id: string
  clinica_id: string
  fecha: string
  hora_inicio: string
  disponible: boolean
}

export interface Mascota {
  id: string
  owner_id: string
  nombre: string
  especie: 'Perro' | 'Gato' | 'Otro'
  raza: string
  fecha_nacimiento: string
  notas: string
  foto_url?: string | null
}

export interface Cita {
  id: string
  mascota_id?: string | null
  slot_id: string
  servicio_id: string
  clinica_id: string
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
  notas_cliente?: string | null
  nombre_cliente?: string | null
  telefono_cliente?: string | null
  mascota_nombre?: string | null
  mascota_especie?: string | null
  created_at: string
  mascota?: Mascota
  servicio?: Servicio
  slot?: Slot
  owner?: Owner
}
