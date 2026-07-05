from contextlib import asynccontextmanager
from datetime import datetime
from time import sleep
from typing import Literal

from fastapi import Body, Depends, FastAPI, Header, Query
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import crud, models, schemas
from .config import settings
from .database import Base, engine, get_db
from .errors import http_exception_handler, validation_exception_handler
from .seed import run as seed_demo_data


def init_database_with_retry(max_attempts: int = 20, delay_seconds: float = 1.5) -> None:
    """Wait for PostgreSQL in Docker Compose, create tables, and seed demo data."""
    last_error: Exception | None = None

    for attempt in range(1, max_attempts + 1):
        try:
            Base.metadata.create_all(bind=engine)
            with engine.begin() as connection:
                connection.execute(text("ALTER TABLE bookings ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(80)"))
                connection.execute(text("ALTER TABLE bookings DROP CONSTRAINT IF EXISTS uq_active_booking_demo"))
                connection.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_bookings_idempotency_key ON bookings (idempotency_key) WHERE idempotency_key IS NOT NULL"))
            seed_demo_data()
            return
        except OperationalError as exc:
            last_error = exc
            print(f"[startup] PostgreSQL is not ready yet: attempt {attempt}/{max_attempts}")
            sleep(delay_seconds)

    raise RuntimeError("PostgreSQL did not become ready in time") from last_error


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database_with_retry()
    yield


app = FastAPI(
    title="APEX Karting API",
    version="0.2.0",
    lifespan=lifespan,
    description="FastAPI backend для клиентского приложения картинг-центра: слоты, брони, профиль и demo-авторизация.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)


@app.get("/health", tags=["System"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/auth/request-code", response_model=schemas.AuthCodeOut, tags=["Auth"])
def request_auth_code(payload: schemas.AuthCodeRequest) -> schemas.AuthCodeOut:
    # Demo-mode: real SMS provider is out of MVP scope. Code is fixed and visible in response.
    return schemas.AuthCodeOut(phone=payload.phone)


@app.post("/api/auth/confirm-code", response_model=schemas.ClientOut, tags=["Auth"])
def confirm_auth_code(payload: schemas.AuthConfirmRequest, db: Session = Depends(get_db)):
    if payload.code != "1111":
        from fastapi import HTTPException, status

        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="auth_code_invalid")
    return crud.get_or_create_client(db, payload.name or "Клиент", payload.phone)


@app.get("/api/profile", response_model=schemas.ClientOut, tags=["Profile"])
def get_profile(phone: str = Query(min_length=10), db: Session = Depends(get_db)):
    return crud.get_client_by_phone(db, phone)


@app.patch("/api/profile", response_model=schemas.ClientOut, tags=["Profile"])
def update_profile(phone: str = Query(min_length=10), payload: schemas.ProfileUpdate | None = None, db: Session = Depends(get_db)):
    client = crud.get_client_by_phone(db, phone)
    if payload is not None:
        client.name = payload.name.strip()
        db.commit()
        db.refresh(client)
    return client


@app.post("/api/demo/reset", response_model=dict[str, str], tags=["System"])
def reset_demo_data():
    seed_demo_data(force=True)
    return {"status": "reset"}


@app.get("/api/slots", response_model=list[schemas.SlotOut], tags=["Slots"])
def list_slots(
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    track_type: Literal["short", "long"] | None = None,
    only_available: bool = False,
    db: Session = Depends(get_db),
):
    return crud.list_slots(db, date_from, date_to, track_type, only_available)


@app.get("/api/slots/{slot_id}", response_model=schemas.SlotOut, tags=["Slots"])
def get_slot(slot_id: str, db: Session = Depends(get_db)):
    return crud.get_slot(db, slot_id)


@app.post("/api/bookings", response_model=schemas.BookingOut, status_code=201, tags=["Bookings"])
def create_booking(
    payload: schemas.BookingCreate,
    db: Session = Depends(get_db),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    booking = crud.create_booking(db, payload, idempotency_key=idempotency_key)
    booking = db.get(models.Booking, booking.id)
    return crud.to_booking_out(booking)


@app.get("/api/bookings", response_model=list[schemas.BookingOut], tags=["Bookings"])
def list_bookings(phone: str = Query(min_length=10), db: Session = Depends(get_db)):
    return [crud.to_booking_out(booking) for booking in crud.list_bookings(db, phone)]


@app.post("/api/bookings/{booking_id}/cancel", response_model=schemas.BookingOut, tags=["Bookings"])
def cancel_booking(
    booking_id: str,
    payload: schemas.BookingCancel | None = Body(default=None),
    db: Session = Depends(get_db),
):
    booking = crud.cancel_booking(db, booking_id, payload.reason if payload else None)
    return crud.to_booking_out(booking)


@app.delete("/api/bookings/{booking_id}", response_model=schemas.BookingOut, tags=["Bookings"])
def delete_booking(booking_id: str, db: Session = Depends(get_db)):
    booking = crud.cancel_booking(db, booking_id, None)
    return crud.to_booking_out(booking)
