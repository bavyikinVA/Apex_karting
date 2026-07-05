from __future__ import annotations

import os
from collections.abc import Generator
from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("APP_CORS_ORIGINS", "http://testserver,http://localhost:3000")

from app import database, main, models, seed  # noqa: E402

engine = create_engine(
    "sqlite+pysqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Use the same in-memory engine for application dependencies and demo seeding in tests.
database.engine = engine
database.SessionLocal = TestingSessionLocal
seed.engine = engine
seed.SessionLocal = TestingSessionLocal


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


main.app.dependency_overrides[database.get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_database() -> Generator[None, None, None]:
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    seed.run(force=True)
    yield
    models.Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client() -> TestClient:
    return TestClient(main.app)


@pytest.fixture
def db_session() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def demo_data(db_session: Session) -> dict[str, models.Slot]:
    short = models.Track(
        name="Короткая трасса",
        type=models.TrackType.short,
        difficulty=models.Difficulty.beginner,
        capacity_cap=8,
        description="Новичковая конфигурация",
    )
    long = models.Track(
        name="Длинная трасса",
        type=models.TrackType.long,
        difficulty=models.Difficulty.experienced,
        capacity_cap=12,
        description="Быстрая конфигурация",
    )
    marshal = models.Marshal(name="Маршал Алексей")
    db_session.add_all([short, long, marshal])
    db_session.flush()

    base = datetime.now().replace(microsecond=0) + timedelta(days=1)
    available = models.Slot(
        track_id=short.id,
        marshal_id=marshal.id,
        start_at=base + timedelta(hours=2),
        duration_minutes=15,
        briefing_minutes=10,
        total_karts=8,
        free_karts=5,
        total_rental_equipment=4,
        free_rental_equipment=4,
        price=1500,
        rental_equipment_price=200,
        address="г. Тест, ул. Стартовая, 1",
        meeting_point="У стойки регистрации",
        status=models.SlotStatus.scheduled,
    )
    full = models.Slot(
        track_id=long.id,
        marshal_id=marshal.id,
        start_at=base + timedelta(hours=3),
        duration_minutes=20,
        briefing_minutes=10,
        total_karts=12,
        free_karts=0,
        total_rental_equipment=6,
        free_rental_equipment=6,
        price=2300,
        rental_equipment_price=300,
        address="г. Тест, ул. Стартовая, 1",
        meeting_point="У стойки регистрации",
        status=models.SlotStatus.scheduled,
    )
    cancelled = models.Slot(
        track_id=long.id,
        marshal_id=marshal.id,
        start_at=base + timedelta(hours=4),
        duration_minutes=20,
        briefing_minutes=10,
        total_karts=12,
        free_karts=5,
        total_rental_equipment=6,
        free_rental_equipment=6,
        price=2300,
        rental_equipment_price=300,
        address="г. Тест, ул. Стартовая, 1",
        meeting_point="У стойки регистрации",
        status=models.SlotStatus.cancelled,
        cancel_reason="Дождь",
    )
    late = models.Slot(
        track_id=short.id,
        marshal_id=marshal.id,
        start_at=datetime.now().replace(microsecond=0) + timedelta(minutes=20),
        duration_minutes=15,
        briefing_minutes=10,
        total_karts=8,
        free_karts=5,
        total_rental_equipment=4,
        free_rental_equipment=4,
        price=1500,
        rental_equipment_price=200,
        address="г. Тест, ул. Стартовая, 1",
        meeting_point="У стойки регистрации",
        status=models.SlotStatus.scheduled,
    )
    db_session.add_all([available, full, cancelled, late])
    db_session.commit()
    return {"available": available, "full": full, "cancelled": cancelled, "late": late}
