import { supabase } from '../supabase'

export async function notificarNuevaReserva(cita_id: string): Promise<void> {
  try {
    await supabase.functions.invoke('send-notification', { body: { cita_id } })
  } catch {
    // Fire-and-forget — la reserva ya está guardada, el email es best-effort
  }
}
