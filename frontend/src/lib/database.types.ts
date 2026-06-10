// Generado automáticamente desde Supabase — no editar a mano
// Proyecto: vetbook (eu-central-1)

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      citas: {
        Row: {
          clinica_id: string
          created_at: string | null
          estado: string | null
          id: string
          mascota_id: string
          notas_cliente: string | null
          reminder_sent: boolean | null
          servicio_id: string
          slot_id: string
        }
        Insert: {
          clinica_id: string
          created_at?: string | null
          estado?: string | null
          id?: string
          mascota_id: string
          notas_cliente?: string | null
          reminder_sent?: boolean | null
          servicio_id: string
          slot_id: string
        }
        Update: {
          clinica_id?: string
          created_at?: string | null
          estado?: string | null
          id?: string
          mascota_id?: string
          notas_cliente?: string | null
          reminder_sent?: boolean | null
          servicio_id?: string
          slot_id?: string
        }
      }
      clinicas: {
        Row: {
          activa: boolean | null
          ciudad: string | null
          created_at: string | null
          descripcion: string | null
          direccion: string | null
          foto_url: string | null
          id: string
          nombre: string
          owner_id: string | null
          slug: string
          telefono: string | null
        }
        Insert: {
          activa?: boolean | null
          ciudad?: string | null
          created_at?: string | null
          descripcion?: string | null
          direccion?: string | null
          foto_url?: string | null
          id?: string
          nombre: string
          owner_id?: string | null
          slug: string
          telefono?: string | null
        }
        Update: {
          activa?: boolean | null
          ciudad?: string | null
          created_at?: string | null
          descripcion?: string | null
          direccion?: string | null
          foto_url?: string | null
          id?: string
          nombre?: string
          owner_id?: string | null
          slug?: string
          telefono?: string | null
        }
      }
      mascotas: {
        Row: {
          created_at: string | null
          especie: string | null
          fecha_nacimiento: string | null
          foto_url: string | null
          id: string
          nombre: string
          notas: string | null
          owner_id: string
          raza: string | null
        }
        Insert: {
          created_at?: string | null
          especie?: string | null
          fecha_nacimiento?: string | null
          foto_url?: string | null
          id?: string
          nombre: string
          notas?: string | null
          owner_id: string
          raza?: string | null
        }
        Update: {
          created_at?: string | null
          especie?: string | null
          fecha_nacimiento?: string | null
          foto_url?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          owner_id?: string
          raza?: string | null
        }
      }
      owners: {
        Row: {
          created_at: string | null
          id: string
          nombre: string
          telefono: string | null
        }
        Insert: {
          created_at?: string | null
          id: string
          nombre: string
          telefono?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          nombre?: string
          telefono?: string | null
        }
      }
      servicios: {
        Row: {
          activo: boolean | null
          clinica_id: string
          duracion_min: number | null
          id: string
          nombre: string
          precio: number | null
        }
        Insert: {
          activo?: boolean | null
          clinica_id: string
          duracion_min?: number | null
          id?: string
          nombre: string
          precio?: number | null
        }
        Update: {
          activo?: boolean | null
          clinica_id?: string
          duracion_min?: number | null
          id?: string
          nombre?: string
          precio?: number | null
        }
      }
      slots: {
        Row: {
          clinica_id: string
          disponible: boolean | null
          fecha: string
          hora_inicio: string
          id: string
        }
        Insert: {
          clinica_id: string
          disponible?: boolean | null
          fecha: string
          hora_inicio: string
          id?: string
        }
        Update: {
          clinica_id?: string
          disponible?: boolean | null
          fecha?: string
          hora_inicio?: string
          id?: string
        }
      }
    }
  }
}
