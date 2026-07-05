from datetime import datetime, timedelta
from random import randint

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from . import models, schemas


def generate_code() -> str:
    return f"APX-{randint(100000, 999999)}"


def normalize_phone(phone: str) -> str:
    return schemas.normalize_ru_phone(phone)


def get_or_create_client(db: Session, name: str, phone: str) -> models.Client:
    normalized_phone = normalize_phone(phone)
    normalized_name = name.strip() or "Клиент"
    client = db.scalar(select(models.Client).where(models.Client.phone == normalized_phone))
    if client:
        if client.name != normalized_name:
            client.name = normalized_name
            db.commit()
            db.refresh(client)
        return client
    client = models.Client(name=normalized_name, phone=normalized_phone)
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


def get_client_by_phone(db: Session, phone: str) -> models.Client:
    normalized = normalize_phone(phone)
    client = db.scalar(select(models.Client).where(models.Client.phone == normalized))
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="client_not_found")
    return client


def list_slots(db: Session, date_from: datetime | None, date_to: datetime | None, track_type: str | None, only_available: bool) -> list[models.Slot]:
    now = datetime.now()
    date_from = date_from or now
    date_to = date_to or now + timedelta(days=7)

    query = (
        select(models.Slot)
        .options(joinedload(models.Slot.track), joinedload(models.Slot.marshal))
        .where(models.Slot.start_at >= date_from, models.Slot.start_at <= date_to)
        .order_by(models.Slot.start_at)
    )
    if track_type:
        query = query.join(models.Slot.track).where(models.Track.type == track_type)
    if only_available:
        query = query.where(models.Slot.status == models.SlotStatus.scheduled, models.Slot.free_karts > 0)
    return list(db.scalars(query).all())


def get_slot(db: Session, slot_id: str) -> models.Slot:
    slot = db.scalar(
        select(models.Slot)
        .options(joinedload(models.Slot.track), joinedload(models.Slot.marshal))
        .where(models.Slot.id == slot_id)
    )
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="slot_not_found")
    return slot


def create_booking(db: Session, payload: schemas.BookingCreate, idempotency_key: str | None = None) -> models.Booking:
    if idempotency_key:
        existing_by_key = db.scalar(
            select(models.Booking)
            .options(
                joinedload(models.Booking.slot).joinedload(models.Slot.track),
                joinedload(models.Booking.slot).joinedload(models.Slot.marshal),
                joinedload(models.Booking.client),
            )
            .where(models.Booking.idempotency_key == idempotency_key)
        )
        if existing_by_key:
            return existing_by_key

    slot = db.scalar(select(models.Slot).where(models.Slot.id == payload.slot_id).with_for_update())
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="slot_not_found")
    if slot.status != models.SlotStatus.scheduled:
        raise HTTPException(status_code=status.HTTP_410_GONE, detail="slot_unavailable")
    if payload.participants_count > slot.free_karts:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="no_seats")
    if payload.equipment_option == "rental" and payload.participants_count > slot.free_rental_equipment:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="no_equipment")

    client = get_or_create_client(db, payload.customer_name, payload.customer_phone)
    active_exists = db.scalar(
        select(models.Booking).where(
            models.Booking.slot_id == slot.id,
            models.Booking.client_id == client.id,
            models.Booking.status == models.BookingStatus.active,
        )
    )
    if active_exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="active_booking_exists")

    rental_count = payload.participants_count if payload.equipment_option == "rental" else 0
    price_total = slot.price * payload.participants_count + slot.rental_equipment_price * rental_count
    slot.free_karts -= payload.participants_count
    slot.free_rental_equipment -= rental_count

    booking = models.Booking(
        code=generate_code(),
        idempotency_key=idempotency_key,
        slot_id=slot.id,
        client_id=client.id,
        participants_count=payload.participants_count,
        equipment_option=models.EquipmentOption(payload.equipment_option),
        price_total=price_total,
        status=models.BookingStatus.active,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def list_bookings(db: Session, phone: str) -> list[models.Booking]:
    normalized = normalize_phone(phone)
    query = (
        select(models.Booking)
        .join(models.Booking.client)
        .options(
            joinedload(models.Booking.slot).joinedload(models.Slot.track),
            joinedload(models.Booking.slot).joinedload(models.Slot.marshal),
            joinedload(models.Booking.client),
        )
        .where(models.Client.phone == normalized)
        .order_by(models.Booking.created_at.desc())
    )
    return list(db.scalars(query).all())


def cancel_booking(db: Session, booking_id: str, reason: str | None) -> models.Booking:
    # PostgreSQL cannot apply FOR UPDATE to nullable sides of OUTER JOINs.
    # Therefore we lock only the Booking row first, without joinedload(),
    # then lock the related Slot row separately because its counters are changed too.
    booking = db.scalar(
        select(models.Booking)
        .where(models.Booking.id == booking_id)
        .with_for_update(of=models.Booking)
    )
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="booking_not_found")

    slot = db.scalar(
        select(models.Slot)
        .where(models.Slot.id == booking.slot_id)
        .with_for_update(of=models.Slot)
    )
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="slot_not_found")

    if booking.status != models.BookingStatus.active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="booking_not_active")
    if slot.start_at - datetime.now() < timedelta(minutes=30):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="late_cancel_forbidden")

    rental_count = booking.participants_count if booking.equipment_option == models.EquipmentOption.rental else 0
    booking.status = models.BookingStatus.cancelled_by_client
    booking.cancelled_at = datetime.utcnow()
    booking.cancel_reason = reason or "Отменено клиентом"
    slot.free_karts = min(slot.total_karts, slot.free_karts + booking.participants_count)
    slot.free_rental_equipment = min(slot.total_rental_equipment, slot.free_rental_equipment + rental_count)
    db.commit()

    # Return an object with all relationships loaded for response serialization.
    refreshed_booking = db.scalar(
        select(models.Booking)
        .options(
            joinedload(models.Booking.slot).joinedload(models.Slot.track),
            joinedload(models.Booking.slot).joinedload(models.Slot.marshal),
            joinedload(models.Booking.client),
        )
        .where(models.Booking.id == booking_id)
    )
    return refreshed_booking or booking


def to_booking_out(booking: models.Booking) -> schemas.BookingOut:
    return schemas.BookingOut(
        id=booking.id,
        code=booking.code,
        status=booking.status.value,
        participants_count=booking.participants_count,
        equipment_option=booking.equipment_option.value,
        price_total=booking.price_total,
        customer_name=booking.client.name,
        customer_phone=booking.client.phone,
        created_at=booking.created_at,
        cancelled_at=booking.cancelled_at,
        cancel_reason=booking.cancel_reason,
        slot=schemas.BookingSlotSnapshot(
            id=booking.slot.id,
            start_at=booking.slot.start_at,
            track_name=booking.slot.track.name,
            marshal_name=booking.slot.marshal.name,
            address=booking.slot.address,
            meeting_point=booking.slot.meeting_point,
        ),
    )
