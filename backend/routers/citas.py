from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import CitaCreate, CitaEstadoUpdate

router = APIRouter()


@router.get("/clinica/{clinica_id}")
def citas_de_clinica(clinica_id: str, x_user_id: str = Header(...)):
    clinica = supabase.table("clinicas").select("owner_id").eq("id", clinica_id).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = (
        supabase.table("citas")
        .select("*, mascotas(*, owners(*)), slots(*), servicios(*)")
        .eq("clinica_id", clinica_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data


@router.get("/owner/{owner_id}")
def citas_del_owner(owner_id: str, x_user_id: str = Header(...)):
    if owner_id != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    mascotas = supabase.table("mascotas").select("id").eq("owner_id", owner_id).execute()
    mascota_ids = [m["id"] for m in mascotas.data]
    if not mascota_ids:
        return []
    result = (
        supabase.table("citas")
        .select("*, mascotas(*), slots(*), servicios(*), clinicas(nombre, slug)")
        .in_("mascota_id", mascota_ids)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data


@router.post("/")
def crear_cita(cita: CitaCreate, x_user_id: str = Header(...)):
    slot = supabase.table("slots").select("*").eq("id", cita.slot_id).single().execute()
    if not slot.data or not slot.data["disponible"]:
        raise HTTPException(status_code=409, detail="El horario ya no está disponible")

    result = supabase.table("citas").insert(cita.model_dump()).execute()
    nueva_cita = result.data[0]

    supabase.table("slots").update({"disponible": False}).eq("id", cita.slot_id).execute()

    return nueva_cita


@router.patch("/{cita_id}/estado")
def cambiar_estado(cita_id: str, body: CitaEstadoUpdate, x_user_id: str = Header(...)):
    cita = supabase.table("citas").select("clinica_id, slot_id").eq("id", cita_id).single().execute()
    if not cita.data:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    clinica = supabase.table("clinicas").select("owner_id").eq("id", cita.data["clinica_id"]).single().execute()
    if not clinica.data or clinica.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")

    result = supabase.table("citas").update({"estado": body.estado}).eq("id", cita_id).execute()

    if body.estado == "cancelada":
        supabase.table("slots").update({"disponible": True}).eq("id", cita.data["slot_id"]).execute()

    return result.data[0]
