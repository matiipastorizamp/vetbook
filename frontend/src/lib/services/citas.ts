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
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(mapCita)
    .sort((a, b) => {
      const fa = `${a.slot?.fecha ?? '9999'}${a.slot?.hora_inicio ?? ''}`
      const fb = `${b.slot?.fecha ?? '9999'}${b.slot?.hora_inicio ?? ''}`
      return fa.localeCompare(fb)
    })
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
  slot_id: string
  servicio_id: string
  clinica_id: string
  nombre_cliente: string
  telefono_cliente: string
  mascota_nombre: string
  mascota_especie: string
  notas_cliente?: string
  mascota_id?: string
}): Promise<Cita> {
  // Verificar disponibilidad antes de insertar
  const { data: slot } = await supabase
    .from('slots')
    .select('disponible')
    .eq('id', payload.slot_id)
    .single()
  if (!slot?.disponible) throw new Error('Este horario ya no está disponible. Por favor elige otro.')

  const { data, error } = await supabase
    .from('citas')
    .insert(payload)
    .select('*, slots(*), servicios(*)')
    .single()
  if (error) {
    // Unique index violation = alguien reservó este slot al mismo tiempo
    if (error.code === '23505') throw new Error('Este horario acaba de ser reservado. Por favor elige otro.')
    throw new Error(error.message)
  }
  // El trigger trg_cita_mark_slot marca el slot como no disponible server-side
  return mapCita(data)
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
