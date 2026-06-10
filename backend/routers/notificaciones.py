import os
from fastapi import APIRouter, HTTPException
from database import supabase
from datetime import date, timedelta
from twilio.rest import Client as TwilioClient
import resend

router = APIRouter()


def _twilio() -> TwilioClient:
    return TwilioClient(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])


def _msg_confirmacion(nombre: str, mascota: str, clinica: str, fecha: str, hora: str, servicio: str) -> str:
    return (
        f"Hola {nombre}! Tu cita para {mascota} en {clinica} está confirmada "
        f"para el {fecha} a las {hora}. Servicio: {servicio}. Hasta pronto! 🐾"
    )


def _msg_recordatorio(nombre: str, fecha: str, hora: str, clinica: str, mascota: str) -> str:
    return (
        f"Hola {nombre}! Te recordamos que mañana {fecha} a las {hora} "
        f"tienes cita en {clinica} para {mascota}. ¿Alguna duda? Escríbenos. 🐾"
    )


def _send_whatsapp(to: str, body: str) -> bool:
    try:
        _twilio().messages.create(
            body=body,
            from_=os.environ["TWILIO_WHATSAPP_FROM"],
            to=f"whatsapp:{to}",
        )
        return True
    except Exception:
        return False


def _send_email_fallback(to_email: str, subject: str, body: str) -> bool:
    try:
        resend.api_key = os.environ["RESEND_API_KEY"]
        resend.Emails.send({
            "from": "VetBook <noreply@vetbook.es>",
            "to": to_email,
            "subject": subject,
            "html": f"""
            <div style="font-family:Inter,sans-serif;max-width:480px;margin:0 auto;padding:24px">
              <div style="text-align:center;margin-bottom:24px">
                <span style="font-size:32px">🐾</span>
                <h2 style="color:#1D9E75;margin:8px 0">VetBook</h2>
              </div>
              <p style="color:#2C2C2A;line-height:1.6">{body}</p>
            </div>
            """,
        })
        return True
    except Exception:
        return False


@router.post("/recordatorio")
def enviar_recordatorios():
    """Cron endpoint: llamar diariamente a las 10am. Envía recordatorios para citas de mañana."""
    manana = str(date.today() + timedelta(days=1))

    citas = (
        supabase.table("citas")
        .select("*, mascotas(nombre, owners(nombre, telefono)), slots(fecha, hora_inicio), clinicas(nombre), servicios(nombre)")
        .eq("reminder_sent", False)
        .in_("estado", ["pendiente", "confirmada"])
        .execute()
    )

    citas_manana = [c for c in citas.data if c.get("slots", {}).get("fecha") == manana]
    enviados = 0

    for cita in citas_manana:
        owner = cita["mascotas"]["owners"]
        nombre = owner.get("nombre", "")
        telefono = owner.get("telefono", "")
        mascota = cita["mascotas"]["nombre"]
        clinica = cita["clinicas"]["nombre"]
        fecha = cita["slots"]["fecha"]
        hora = cita["slots"]["hora_inicio"][:5]

        msg = _msg_recordatorio(nombre, fecha, hora, clinica, mascota)
        _send_whatsapp(telefono, msg) if telefono else False

        supabase.table("citas").update({"reminder_sent": True}).eq("id", cita["id"]).execute()
        enviados += 1

    return {"enviados": enviados, "fecha": manana}


@router.post("/confirmacion/{cita_id}")
def enviar_confirmacion(cita_id: str):
    cita = (
        supabase.table("citas")
        .select("*, mascotas(nombre, owners(nombre, telefono)), slots(fecha, hora_inicio), clinicas(nombre), servicios(nombre)")
        .eq("id", cita_id)
        .single()
        .execute()
    )

    if not cita.data:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    c = cita.data
    owner = c["mascotas"]["owners"]
    msg = _msg_confirmacion(
        nombre=owner.get("nombre", ""),
        mascota=c["mascotas"]["nombre"],
        clinica=c["clinicas"]["nombre"],
        fecha=c["slots"]["fecha"],
        hora=c["slots"]["hora_inicio"][:5],
        servicio=c["servicios"]["nombre"],
    )

    telefono = owner.get("telefono", "")
    sent = _send_whatsapp(telefono, msg) if telefono else False
    return {"sent": sent, "channel": "whatsapp" if sent else "none"}
