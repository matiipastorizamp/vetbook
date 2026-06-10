from pydantic import BaseModel
from typing import Optional, Literal
from datetime import date, time
from decimal import Decimal


class ClinicaCreate(BaseModel):
    nombre: str
    slug: str
    descripcion: Optional[str] = None
    direccion: Optional[str] = None
    ciudad: Optional[str] = None
    telefono: Optional[str] = None
    foto_url: Optional[str] = None


class ClinicaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    direccion: Optional[str] = None
    ciudad: Optional[str] = None
    telefono: Optional[str] = None
    foto_url: Optional[str] = None
    activa: Optional[bool] = None


class ServicioCreate(BaseModel):
    nombre: str
    duracion_min: int = 30
    precio: Decimal
    activo: bool = True


class SlotCreate(BaseModel):
    fecha: date
    hora_inicio: time


class SlotsCreateBulk(BaseModel):
    slots: list[SlotCreate]


class MascotaCreate(BaseModel):
    nombre: str
    especie: Literal["Perro", "Gato", "Otro"]
    raza: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    notas: Optional[str] = None


class CitaCreate(BaseModel):
    mascota_id: str
    slot_id: str
    servicio_id: str
    clinica_id: str
    notas_cliente: Optional[str] = None


class CitaEstadoUpdate(BaseModel):
    estado: Literal["pendiente", "confirmada", "cancelada", "completada"]


class OwnerCreate(BaseModel):
    nombre: str
    telefono: Optional[str] = None
