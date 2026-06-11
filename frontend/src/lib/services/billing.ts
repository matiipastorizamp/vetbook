import { supabase } from '../supabase'

export interface Suscripcion {
  id: string
  clinica_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  estado: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid'
  trial_end: string | null
  current_period_end: string | null
  created_at: string
}

export async function getSuscripcion(clinica_id: string): Promise<Suscripcion | null> {
  const { data, error } = await supabase
    .from('suscripciones')
    .select('*')
    .eq('clinica_id', clinica_id)
    .order('created_at', { ascending: false })
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data as Suscripcion | null
}

export async function crearCheckoutSession(): Promise<string> {
  const { data, error } = await supabase.functions.invoke('create-checkout-session', {
    body: { return_url: `${window.location.origin}/dashboard?checkout=success` },
  })
  if (error) throw new Error(error.message)
  if (!data?.url) throw new Error('No se pudo crear la sesión de pago')
  return data.url as string
}
