from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator


def normalize_ru_phone(value: str) -> str:
    digits = "".join(ch for ch in value if ch.isdigit())
    if len(digits) == 10:
        return f"+7{digits}"
    if len(digits) == 11 and digits.startswith("8"):
        return f"+7{digits[1:]}"
    if len(digits) == 11 and digits.startswith("7"):
        return f"+{digits}"
    raise ValueError("phone must be Russian number in +7 format")


class ErrorResponse(BaseModel):
    code: str
    message: str


class AuthCodeRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=24)

    @field_validator("phone")
    @classmethod
    def normalize_phone(cls, value: str) -> str:
        return normalize_ru_phone(value)


class AuthCodeOut(BaseModel):
    phone: str
    expires_in_seconds: int = 300
    demo_code: str = "1111"


class AuthConfirmRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=24)
    code: str = Field(min_length=4, max_length=6)
    name: str | None = Field(default=None, max_length=120)

    @field_validator("phone")
    @classmethod
    def normalize_phone(cls, value: str) -> str:
        return normalize_ru_phone(value)


class ClientOut(BaseModel):
    id: str
    name: str
    phone: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=120)


class TrackOut(BaseModel):
    id: str
    name: str
    type: Literal["short", "long"]
    difficulty: Literal["beginner", "experienced"]
    capacity_cap: int
    description: str

    model_config = {"from_attributes": True}


class MarshalOut(BaseModel):
    id: str
    name: str

    model_config = {"from_attributes": True}


class SlotOut(BaseModel):
    id: str
    start_at: datetime
    duration_minutes: int
    briefing_minutes: int
    track: TrackOut
    marshal: MarshalOut
    total_karts: int
    free_karts: int
    total_rental_equipment: int
    free_rental_equipment: int
    price: int
    rental_equipment_price: int
    address: str
    meeting_point: str
    status: Literal["scheduled", "cancelled", "completed"]
    cancel_reason: str | None = None

    model_config = {"from_attributes": True}


class BookingCreate(BaseModel):
    slot_id: str
    customer_name: str = Field(min_length=1, max_length=120)
    customer_phone: str = Field(min_length=10, max_length=24)
    participants_count: int = Field(ge=1, le=12)
    equipment_option: Literal["own", "rental"]

    @field_validator("customer_phone")
    @classmethod
    def normalize_phone(cls, value: str) -> str:
        return normalize_ru_phone(value)


class BookingCancel(BaseModel):
    reason: str | None = None


class BookingSlotSnapshot(BaseModel):
    id: str
    start_at: datetime
    track_name: str
    marshal_name: str
    address: str
    meeting_point: str


class BookingOut(BaseModel):
    id: str
    code: str
    status: Literal["active", "completed", "cancelled_by_client", "cancelled_by_center"]
    participants_count: int
    equipment_option: Literal["own", "rental"]
    price_total: int
    customer_name: str
    customer_phone: str
    created_at: datetime
    cancelled_at: datetime | None = None
    cancel_reason: str | None = None
    slot: BookingSlotSnapshot
