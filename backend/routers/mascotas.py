from fastapi import APIRouter, HTTPException, Header
from database import supabase
from models import MascotaCreate

router = APIRouter()


@router.get("/")
def mis_mascotas(x_user_id: str = Header(...)):
    result = supabase.table("mascotas").select("*").eq("owner_id", x_user_id).execute()
    return result.data


@router.post("/")
def crear_mascota(mascota: MascotaCreate, x_user_id: str = Header(...)):
    result = supabase.table("mascotas").insert({
        **mascota.model_dump(exclude_none=True),
        "owner_id": x_user_id,
    }).execute()
    return result.data[0]


@router.patch("/{mascota_id}")
def actualizar_mascota(mascota_id: str, datos: MascotaCreate, x_user_id: str = Header(...)):
    existing = supabase.table("mascotas").select("owner_id").eq("id", mascota_id).single().execute()
    if not existing.data or existing.data["owner_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="No autorizado")
    result = (
        supabase.table("mascotas")
        .update(datos.model_dump(exclude_none=True))
        .eq("id", mascota_id)
        .execute()
    )
    return result.data[0]
