import logging
import httpx
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def job_recordatorios() -> None:
    """Se ejecuta diariamente a las 10:00.
    Llama al endpoint de recordatorios para enviar WhatsApp a citas de mañana."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                "http://localhost:8000/notificaciones/recordatorio",
                timeout=30.0,
            )
            resp.raise_for_status()
            data = resp.json()
            logger.info(
                "Recordatorios enviados: %d para %s",
                data.get("enviados", 0),
                data.get("fecha"),
            )
    except Exception as exc:
        logger.error("Error en job_recordatorios: %s", exc)


def start_scheduler() -> None:
    scheduler.add_job(
        job_recordatorios,
        trigger=CronTrigger(hour=10, minute=0, timezone="Europe/Madrid"),
        id="recordatorios_diarios",
        replace_existing=True,
        misfire_grace_time=3600,  # si el server estaba caído, ejecutar hasta 1h tarde
    )
    scheduler.start()
    logger.info("Scheduler iniciado — recordatorios cada día a las 10:00 (Europe/Madrid)")
