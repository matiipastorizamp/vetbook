import { supabase } from '../supabase'
import type { Clinica } from '../../types'

export async function getClinicas(ciudad?: string): Promise<Clinica[]> {
  let query = supabase
    .from('clinicas')
    .select('*, servicios(*)')
    .eq('activa', true)
  if (ciudad && ciudad !== 'Todas') query = query.eq('ciudad', ciudad)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Clinica[]
}

export async function getClinicaBySlug(slug: string): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .select('*, servicios(*)')
    .eq('slug', slug)
    .eq('activa', true)
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}

export async function createClinica(payload: {
  nombre: string
  slug: string
  descripcion?: string
  direccion?: string
  ciudad?: string
  telefono?: string
  foto_url?: string
  owner_id: string
}): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .insert(payload)
    .select('*, servicios(*)')
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}

export async function updateClinica(id: string, payload: Partial<Clinica>): Promise<Clinica> {
  const { data, error } = await supabase
    .from('clinicas')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data as Clinica
}
