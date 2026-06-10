import { supabase } from '../supabase'
import type { Slot } from '../../types'

export async function getSlotsByClinica(clinica_id: string): Promise<Slot[]> {
  const hoy = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('slots')
    .select('*')
    .eq('clinica_id', clinica_id)
    .gte('fecha', hoy)
    .order('fecha')
    .order('hora_inicio')
  if (error) throw new Error(error.message)
  return (data ?? []) as Slot[]
}

export async function createSlotsBulk(
  clinica_id: string,
  slots: { fecha: string; hora_inicio: string }[]
): Promise<number> {
  const payload = slots.map(s => ({ clinica_id, fecha: s.fecha, hora_inicio: s.hora_inicio }))
  const { data, error } = await supabase
    .from('slots')
    .upsert(payload, { onConflict: 'clinica_id,fecha,hora_inicio' })
    .select()
  if (error) throw new Error(error.message)
  return data.length
}

export async function deleteSlot(id: string): Promise<void> {
  const { error } = await supabase
    .from('slots')
    .delete()
    .eq('id', id)
    .eq('disponible', true)
  if (error) throw new Error(error.message)
}
