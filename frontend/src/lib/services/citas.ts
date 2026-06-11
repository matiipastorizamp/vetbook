import { supabase } from '../supabase'
import type { Cita } from '../../types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCita(row: any): Cita {
  return {
    ...row,
    mascota: row.mascotas ? { ...row.mascotas, owner: row.mascotas.owners } : undefined,
    slot: row.slots ?? undefined,
    servicio: row.servicios ?? undefined,
    owner: row.mascotas?.owners ?? undefined,
  }
}

export async function getCitasByClinica(clinica_id: string): Promise<Cita[]> {
  const { data, error } = await supabase
    .from('citas')
    .select('*, mascotas(*, owners(*)), slots(*), servicios(*)')
    .eq('clinica_id', clinica_id)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCita)
}

export async function getCitasByOwner(owner_id: string): Promise<Cita[]> {
  const { data: mascotas } = await supabase
    .from('mascotas')
    .select('id')
    .eq('owner_id', owner_id)
  if (!mascotas?.length) return []
  const ids = mascotas.map(m => m.id)
  const { data, error } = await supabase
    .from('citas')
    .select('*, mascotas(*), slots(*), servicios(*)')
    .in('mascota_id', ids)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCita)
}

export async function createCita(payload: {
  mascota_id: string
  slot_id: string
  servicio_id: string
  clinica_id: string
  notas_cliente?: string
}): Promise<Cita> {
  const { data: slot } = await supabase
    .from('slots')
    .select('disponible')
    .eq('id', payload.slot_id)
    .single()
  if (!slot?.disponible) throw new Error('El horario ya no está disponible')

  const { data, error } = await supabase
    .from('citas')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)

  await supabase.from('slots').update({ disponible: false }).eq('id', payload.slot_id)
  return data as Cita
}

export async function updateEstadoCita(
  id: string,
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada',
  slot_id?: string
): Promise<Cita> {
  const { data, error } = await supabase
    .from('citas')
    .update({ estado })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)

  if (estado === 'cancelada' && slot_id) {
    await supabase.from('slots').update({ disponible: true }).eq('id', slot_id)
  }
  return data as Cita
}
