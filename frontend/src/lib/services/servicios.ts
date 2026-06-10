import { supabase } from '../supabase'
import type { Servicio } from '../../types'

export async function getServiciosByClinica(clinica_id: string): Promise<Servicio[]> {
  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .eq('clinica_id', clinica_id)
    .order('nombre')
  if (error) throw new Error(error.message)
  return (data ?? []) as Servicio[]
}

export async function createServicio(payload: {
  clinica_id: string
  nombre: string
  duracion_min: number
  precio: number
  activo?: boolean
}): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicios')
    .insert({ ...payload, activo: payload.activo ?? true })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Servicio
}

export async function updateServicio(id: string, payload: Partial<Servicio>): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicios')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Servicio
}

export async function deleteServicio(id: string): Promise<void> {
  // Soft delete — marca como inactivo para no romper citas existentes
  const { error } = await supabase
    .from('servicios')
    .update({ activo: false })
    .eq('id', id)
  if (error) throw new Error(error.message)
}
