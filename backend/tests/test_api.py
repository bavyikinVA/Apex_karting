import os
from datetime import datetime, timedelta

os.environ["DATABASE_URL"] = "sqlite:///./test_apex_kart.db"
os.environ["APP_CORS_ORIGINS"] = "*"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Slot, SlotStatus
from app.seed import run as seed_demo_data


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    return TestClient(app)


def first_available_slot(client, *, min_free=1, rental=False):
    slots = client.get("/api/slots").json()
    for slot in slots:
        if slot["status"] != "scheduled":
            continue
        if slot["free_karts"] < min_free:
            continue
        if rental and slot["free_rental_equipment"] < min_free:
            continue
        return slot
    raise AssertionError("No suitable slot in demo seed")


def create_booking(client, slot_id=None, phone="+79525556644", participants=1, equipment="own", key="test-key"):
    if slot_id is None:
        slot_id = first_available_slot(client, min_free=participants, rental=equipment == "rental")["id"]
    return client.post(
        "/api/bookings",
        headers={"Idempotency-Key": key},
        json={
            "slot_id": slot_id,
            "customer_name": "Артём",
            "customer_phone": phone,
            "participants_count": participants,
            "equipment_option": equipment,
        },
    )


def test_health_and_slots(client):
    assert client.get("/health").json() == {"status": "ok"}
    response = client.get("/api/slots")
    assert response.status_code == 200
    assert len(response.json()) >= 7


def test_auth_confirm_creates_persistent_client_and_profile(client):
    response = client.post("/api/auth/confirm-code", json={"phone": "89525556644", "code": "1111", "name": "Артём"})
    assert response.status_code == 200
    assert response.json()["phone"] == "+79525556644"

    profile = client.get("/api/profile", params={"phone": "+79525556644"})
    assert profile.status_code == 200
    assert profile.json()["name"] == "Артём"


def test_auth_rejects_wrong_code(client):
    response = client.post("/api/auth/confirm-code", json={"phone": "+79525556644", "code": "0000"})
    assert response.status_code == 401
    assert response.json()["code"] == "auth_code_invalid"


def test_create_booking_decreases_free_karts_and_lists_by_phone(client):
    slot = first_available_slot(client, min_free=2, rental=True)
    before_free = slot["free_karts"]

    response = create_booking(client, slot_id=slot["id"], participants=2, equipment="rental")
    assert response.status_code == 201
    booking = response.json()
    assert booking["status"] == "active"
    assert booking["price_total"] == slot["price"] * 2 + slot["rental_equipment_price"] * 2

    refreshed_slot = client.get(f"/api/slots/{slot['id']}").json()
    assert refreshed_slot["free_karts"] == before_free - 2

    bookings = client.get("/api/bookings", params={"phone": "+79525556644"}).json()
    assert [item["id"] for item in bookings] == [booking["id"]]


def test_idempotency_key_returns_same_booking(client):
    slot = first_available_slot(client)
    first = create_booking(client, slot_id=slot["id"], key="same-key")
    second = create_booking(client, slot_id=slot["id"], key="same-key")
    assert first.status_code == 201
    assert second.status_code == 201
    assert first.json()["id"] == second.json()["id"]


def test_duplicate_active_booking_for_same_slot_is_rejected(client):
    slot = first_available_slot(client)
    assert create_booking(client, slot_id=slot["id"], key="k1").status_code == 201
    response = create_booking(client, slot_id=slot["id"], key="k2")
    assert response.status_code == 409
    assert response.json()["code"] == "active_booking_exists"


def test_no_seats_and_no_equipment_errors(client):
    low_capacity = next(slot for slot in client.get("/api/slots").json() if slot["status"] == "scheduled" and slot["free_karts"] == 1)
    no_seats = create_booking(client, slot_id=low_capacity["id"], participants=2, key="no-seats")
    assert no_seats.status_code == 409
    assert no_seats.json()["code"] == "no_seats"

    low_equipment = next(slot for slot in client.get("/api/slots").json() if slot["status"] == "scheduled" and slot["free_rental_equipment"] == 1)
    no_equipment = create_booking(client, slot_id=low_equipment["id"], participants=2, equipment="rental", key="no-equipment")
    assert no_equipment.status_code == 409
    assert no_equipment.json()["code"] == "no_equipment"


def test_cancelled_slot_cannot_be_booked(client):
    cancelled = next(slot for slot in client.get("/api/slots").json() if slot["status"] == "cancelled")
    response = create_booking(client, slot_id=cancelled["id"], key="cancelled-slot")
    assert response.status_code == 410
    assert response.json()["code"] == "slot_unavailable"


def test_cancel_booking_with_post_body_restores_capacity(client):
    slot = first_available_slot(client, min_free=2, rental=True)
    booking = create_booking(client, slot_id=slot["id"], participants=2, equipment="rental").json()

    response = client.post(f"/api/bookings/{booking['id']}/cancel", json={"reason": "Передумали"})
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled_by_client"
    assert response.json()["cancel_reason"] == "Передумали"

    restored = client.get(f"/api/slots/{slot['id']}").json()
    assert restored["free_karts"] == slot["free_karts"]
    assert restored["free_rental_equipment"] == slot["free_rental_equipment"]


def test_cancel_booking_without_body_and_delete_alias(client):
    first = create_booking(client, phone="+79525556645", key="empty-body").json()
    empty_body = client.post(f"/api/bookings/{first['id']}/cancel")
    assert empty_body.status_code == 200
    assert empty_body.json()["status"] == "cancelled_by_client"

    second = create_booking(client, phone="+79525556646", key="delete-body").json()
    deleted = client.delete(f"/api/bookings/{second['id']}")
    assert deleted.status_code == 200
    assert deleted.json()["status"] == "cancelled_by_client"


def test_cancel_booking_twice_returns_business_error(client):
    booking = create_booking(client).json()
    assert client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 200
    response = client.post(f"/api/bookings/{booking['id']}/cancel")
    assert response.status_code == 400
    assert response.json()["code"] == "booking_not_active"


def test_late_cancel_is_forbidden(client):
    slot = first_available_slot(client)
    with SessionLocal() as db:
        db_slot = db.get(Slot, slot["id"])
        db_slot.start_at = datetime.now() + timedelta(minutes=10)
        db.commit()

    booking = create_booking(client, slot_id=slot["id"]).json()
    response = client.post(f"/api/bookings/{booking['id']}/cancel")
    assert response.status_code == 403
    assert response.json()["code"] == "late_cancel_forbidden"


def test_profile_update_and_validation_errors(client):
    client.post("/api/auth/confirm-code", json={"phone": "+79525556644", "code": "1111", "name": "Старое имя"})
    updated = client.patch("/api/profile", params={"phone": "+79525556644"}, json={"name": "Новое имя"})
    assert updated.status_code == 200
    assert updated.json()["name"] == "Новое имя"

    invalid_booking = client.post("/api/bookings", json={"slot_id": "x", "customer_name": "", "customer_phone": "123", "participants_count": 0, "equipment_option": "own"})
    assert invalid_booking.status_code == 422
    assert invalid_booking.json()["code"] == "validation_error"


def test_get_unknown_entities(client):
    assert client.get("/api/slots/missing").status_code == 404
    assert client.get("/api/profile", params={"phone": "+79990000000"}).status_code == 404
    assert client.post("/api/bookings/missing/cancel").status_code == 404


def test_demo_reset_endpoint_recreates_future_schedule(client):
    with SessionLocal() as db:
        for slot in db.query(Slot).all():
            slot.start_at = datetime.now() - timedelta(days=2)
        db.commit()

    assert client.get("/api/slots").json() == []

    response = client.post("/api/demo/reset")
    assert response.status_code == 200
    assert response.json() == {"status": "reset"}

    slots = client.get("/api/slots").json()
    assert len(slots) >= 7
    assert all(datetime.fromisoformat(slot["start_at"]) >= datetime.now() - timedelta(minutes=1) for slot in slots)


def test_error_message_is_friendly_for_late_cancel(client):
    slot = first_available_slot(client)
    with SessionLocal() as db:
        db_slot = db.get(Slot, slot["id"])
        db_slot.start_at = datetime.now() + timedelta(minutes=10)
        db.commit()

    booking = create_booking(client, slot_id=slot["id"], key="friendly-late").json()
    response = client.post(f"/api/bookings/{booking['id']}/cancel")
    assert response.status_code == 403
    assert response.json()["message"].startswith("До старта осталось меньше 30 минут")
