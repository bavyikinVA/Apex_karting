from datetime import datetime
from enum import StrEnum
from uuid import uuid4

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class TrackType(StrEnum):
    short = "short"
    long = "long"


class Difficulty(StrEnum):
    beginner = "beginner"
    experienced = "experienced"


class SlotStatus(StrEnum):
    scheduled = "scheduled"
    cancelled = "cancelled"
    completed = "completed"


class EquipmentOption(StrEnum):
    own = "own"
    rental = "rental"


class BookingStatus(StrEnum):
    active = "active"
    completed = "completed"
    cancelled_by_client = "cancelled_by_client"
    cancelled_by_center = "cancelled_by_center"


class Client(Base):
    __tablename__ = "clients"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(24), unique=True, index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    bookings: Mapped[list["Booking"]] = relationship(back_populates="client")


class Track(Base):
    __tablename__ = "tracks"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    type: Mapped[TrackType] = mapped_column(Enum(TrackType), nullable=False)
    difficulty: Mapped[Difficulty] = mapped_column(Enum(Difficulty), nullable=False)
    capacity_cap: Mapped[int] = mapped_column(Integer, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    slots: Mapped[list["Slot"]] = relationship(back_populates="track")


class Marshal(Base):
    __tablename__ = "marshals"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)

    slots: Mapped[list["Slot"]] = relationship(back_populates="marshal")


class Slot(Base):
    __tablename__ = "slots"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    track_id: Mapped[str] = mapped_column(ForeignKey("tracks.id"), nullable=False)
    marshal_id: Mapped[str] = mapped_column(ForeignKey("marshals.id"), nullable=False)
    start_at: Mapped[datetime] = mapped_column(DateTime, index=True, nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    briefing_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    total_karts: Mapped[int] = mapped_column(Integer, nullable=False)
    free_karts: Mapped[int] = mapped_column(Integer, nullable=False)
    total_rental_equipment: Mapped[int] = mapped_column(Integer, nullable=False)
    free_rental_equipment: Mapped[int] = mapped_column(Integer, nullable=False)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    rental_equipment_price: Mapped[int] = mapped_column(Integer, nullable=False)
    address: Mapped[str] = mapped_column(String(255), nullable=False)
    meeting_point: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[SlotStatus] = mapped_column(Enum(SlotStatus), default=SlotStatus.scheduled, nullable=False)
    cancel_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    track: Mapped[Track] = relationship(back_populates="slots")
    marshal: Mapped[Marshal] = relationship(back_populates="slots")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="slot")


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    code: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    idempotency_key: Mapped[str | None] = mapped_column(String(80), unique=True, nullable=True)
    slot_id: Mapped[str] = mapped_column(ForeignKey("slots.id"), nullable=False)
    client_id: Mapped[str] = mapped_column(ForeignKey("clients.id"), nullable=False)
    participants_count: Mapped[int] = mapped_column(Integer, nullable=False)
    equipment_option: Mapped[EquipmentOption] = mapped_column(Enum(EquipmentOption), nullable=False)
    price_total: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[BookingStatus] = mapped_column(Enum(BookingStatus), default=BookingStatus.active, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    cancel_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    slot: Mapped[Slot] = relationship(back_populates="bookings")
    client: Mapped[Client] = relationship(back_populates="bookings")
