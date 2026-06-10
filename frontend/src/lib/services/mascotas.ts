import { supabase } from '../supabase'
import type { Mascota } from '../../types'

export async function getMisMascotas(owner_id: string): Promise<Mascota[]> {
  const { data, error } = await supabase
    .from('mascotas')
    .select('*')
    .eq('owner_id', owner_id)
    .order('created_at')
  if (error) throw new Error(error.message)
  return (data ?? []) as Mascota[]
}

export async function createMascota(payload: {
  owner_id: string
  nombre: string
  especie: 'Perro' | 'Gato' | 'Otro'
  raza?: string
  fecha_nacimiento?: string
  notas?: string
}): Promise<Mascota> {
  const { data, error } = await supabase
    .from('mascotas')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Mascota
}

export async function updateMascota(id: string, payload: Partial<Mascota>): Promise<Mascota> {
  const { data, error } = await supabase
    .from('mascotas')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Mascota
}
