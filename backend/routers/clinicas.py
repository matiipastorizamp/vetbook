from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import ClinicaCreate, ClinicaUpdate, ServicioCreate, SlotsCreateBulk

router = APIRouter()


@router.get("/")
def listar_clinicas(ciudad: str | None = None):
    query = supabase.table("clinicas").select("*, servicios(*)").eq("activa", True)
    if ciudad:
        query = query.eq("ciudad", ciudad)
    result = query.execute()
    return result.data


@router.get("/{slug}")
def get_clinica(slug: str):
    result = (
        supabase.table("clinicas")
        .select("*, servicios(*), slots(*)")
        .eq("slug", slug)
        .eq("activa", True)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Clínica no encontrada")
    return result.data


@router.post("/")
def crear_clinica(clinica: ClinicaCreate, x_user_id: str = Header(...)):
    existing = supabase.table("clinicas").select("id").eq("slug", clinica.slug).execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="El slug ya está en uso")
    result = supabase.table("clinicas").insert({
        **clinica.model_dump(),
        "owner_id": x_user_id,
    }).execute()
    return result.data[0]


@router.patch("/{clinica_id}")
def actualizar_clinica(clinica_id: str, datos: ClinicaUpdate, x_user_id: str = Header(...)):
    existing = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not existing.data or existing.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = (
        supabase.table("clinicas")
        .update(datos.model_dump(exclude_none=True))
        .eq("id", clinica_id)
        .execute()
    )
    return result.data[0]


@router.post("/{clinica_id}/servicios")
def crear_servicio(clinica_id: str, servicio: ServicioCreate, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = supabase.table("servicios").insert({
        **servicio.model_dump(),
        "clinica_id": clinica_id,
    }).execute()
    return result.data[0]


@router.post("/{clinica_id}/slots/bulk")
def crear_slots_bulk(clinica_id: str, payload: SlotsCreateBulk, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    slots = [
        {"clinica_id": clinica_id, "fecha": str(s.fecha), "hora_inicio": str(s.hora_inicio)}
        for s in payload.slots
    ]
    result = supabase.table("slots").upsert(slots, on_conflict="clinica_id,fecha,hora_inicio").execute()
    return {"created": len(result.data)}
