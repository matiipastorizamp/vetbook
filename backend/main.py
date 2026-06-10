from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import clinicas, citas, mascotas, notificaciones
from scheduler import start_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield


app = FastAPI(title="VetBook API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://vetbook.es"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(clinicas.router, prefix="/clinicas", tags=["clinicas"])
app.include_router(citas.router, prefix="/citas", tags=["citas"])
app.include_router(mascotas.router, prefix="/mascotas", tags=["mascotas"])
app.include_router(notificaciones.router, prefix="/notificaciones", tags=["notificaciones"])


@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0"}
