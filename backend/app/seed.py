from datetime import datetime, timedelta

from sqlalchemy import delete, func, select

from .database import Base, SessionLocal, engine
from .models import Booking, Client, Difficulty, Marshal, Slot, SlotStatus, Track, TrackType


def _clear_demo_data(db) -> None:
    # В учебном MVP вся БД является demo-набором. Сначала удаляем зависимые строки.
    db.execute(delete(Booking))
    db.execute(delete(Client))
    db.execute(delete(Slot))
    db.execute(delete(Marshal))
    db.execute(delete(Track))
    db.commit()


def should_reseed_demo_data(db) -> bool:
    if db.scalar(select(func.count(Track.id))) == 0:
        return True
    # При volume Postgres demo-слоты могли остаться со вчерашнего запуска.
    # Если будущих слотов уже нет, пересоздаём расписание относительно текущей даты.
    future_slots_count = db.scalar(select(func.count(Slot.id)).where(Slot.start_at >= datetime.now()))
    return future_slots_count == 0


def run(*, force: bool = False) -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if force or should_reseed_demo_data(db):
            _clear_demo_data(db)
        elif db.query(Track).count() > 0:
            return

        short = Track(
            name="Короткая трасса",
            type=TrackType.short,
            difficulty=Difficulty.beginner,
            capacity_cap=8,
            description="Новичковая конфигурация с понятными поворотами и ограничением скорости.",
        )
        long = Track(
            name="Длинная трасса",
            type=TrackType.long,
            difficulty=Difficulty.experienced,
            capacity_cap=12,
            description="Полная быстрая конфигурация для уверенных участников и вечерних заездов.",
        )
        marshals = [Marshal(name=name) for name in ["Алексей", "Марина", "Игорь", "Денис", "Сергей"]]
        db.add_all([short, long, *marshals])
        db.flush()

        base = datetime.now().replace(hour=10, minute=0, second=0, microsecond=0) + timedelta(days=1)
        common = {
            "address": "г. Воронеж, ул. Окружная, 12",
            "meeting_point": "стойка регистрации у входа на трассу",
        }
        slots = [
            Slot(track_id=short.id, marshal_id=marshals[0].id, start_at=base, duration_minutes=15, briefing_minutes=10, total_karts=8, free_karts=8, total_rental_equipment=8, free_rental_equipment=8, price=1400, rental_equipment_price=250, status=SlotStatus.scheduled, **common),
            Slot(track_id=short.id, marshal_id=marshals[2].id, start_at=base + timedelta(hours=2, minutes=30), duration_minutes=15, briefing_minutes=10, total_karts=8, free_karts=3, total_rental_equipment=3, free_rental_equipment=2, price=1500, rental_equipment_price=300, status=SlotStatus.scheduled, **common),
            Slot(track_id=long.id, marshal_id=marshals[1].id, start_at=base + timedelta(hours=5), duration_minutes=20, briefing_minutes=10, total_karts=12, free_karts=6, total_rental_equipment=8, free_rental_equipment=4, price=2200, rental_equipment_price=300, status=SlotStatus.scheduled, **common),
            Slot(track_id=long.id, marshal_id=marshals[3].id, start_at=base + timedelta(days=1, hours=8), duration_minutes=20, briefing_minutes=10, total_karts=12, free_karts=0, total_rental_equipment=6, free_rental_equipment=2, price=2300, rental_equipment_price=300, status=SlotStatus.scheduled, **common),
            Slot(track_id=short.id, marshal_id=marshals[4].id, start_at=base + timedelta(days=2, hours=1), duration_minutes=15, briefing_minutes=10, total_karts=8, free_karts=5, total_rental_equipment=5, free_rental_equipment=5, price=1400, rental_equipment_price=250, status=SlotStatus.scheduled, **common),
            Slot(track_id=long.id, marshal_id=marshals[0].id, start_at=base + timedelta(days=3, hours=6), duration_minutes=20, briefing_minutes=10, total_karts=12, free_karts=9, total_rental_equipment=2, free_rental_equipment=1, price=2200, rental_equipment_price=300, status=SlotStatus.scheduled, **common),
            Slot(track_id=short.id, marshal_id=marshals[2].id, start_at=base + timedelta(days=4, hours=3), duration_minutes=15, briefing_minutes=10, total_karts=8, free_karts=1, total_rental_equipment=0, free_rental_equipment=0, price=1500, rental_equipment_price=300, status=SlotStatus.scheduled, meeting_point="шатёр инструктажа рядом с пит-лейном", address=common["address"]),
            Slot(track_id=long.id, marshal_id=marshals[3].id, start_at=base + timedelta(days=5, hours=9), duration_minutes=20, briefing_minutes=10, total_karts=12, free_karts=5, total_rental_equipment=5, free_rental_equipment=5, price=2300, rental_equipment_price=300, status=SlotStatus.cancelled, cancel_reason="Сильный дождь, трасса небезопасна", **common),
            Slot(track_id=short.id, marshal_id=marshals[1].id, start_at=base + timedelta(days=6, hours=4), duration_minutes=15, briefing_minutes=10, total_karts=8, free_karts=6, total_rental_equipment=6, free_rental_equipment=6, price=1300, rental_equipment_price=250, status=SlotStatus.scheduled, **common),
        ]
        db.add_all(slots)
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    run()
