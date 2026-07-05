# План и реализация backend-расширения

## Цель

Расширить учебный MVP до версии с реальным backend: FastAPI + Pydantic + PostgreSQL. Frontend должен уметь работать с API и сохранять бронирования в базе данных, а не только в `localStorage`.

## Что добавлено

### Frontend

- файл `api.js` с API-клиентом;
- загрузка слотов через `GET /api/slots`;
- создание брони через `POST /api/bookings`;
- загрузка броней клиента через `GET /api/bookings?phone=...`;
- отмена брони через `POST /api/bookings/{id}/cancel`;
- fallback в demo-режим, если backend недоступен;
- личный кабинет с demo-входом по телефону;
- профиль клиента;
- отображение источника данных: `PostgreSQL` или `localStorage`.

### Backend

- FastAPI-приложение;
- Pydantic-схемы;
- SQLAlchemy-модели;
- PostgreSQL в Docker Compose;
- CORS;
- единая матрица ошибок;
- demo-авторизация;
- профиль клиента;
- транзакционное бронирование;
- `Idempotency-Key`;
- Swagger tags;
- Alembic-заготовка.

## API

| Метод | Путь | Назначение |
|---|---|---|
| POST | `/api/auth/request-code` | Запрос demo-кода |
| POST | `/api/auth/confirm-code` | Вход по demo-коду `1111` |
| GET | `/api/profile?phone=...` | Получить профиль |
| PATCH | `/api/profile?phone=...` | Обновить имя профиля |
| GET | `/api/slots` | Получить слоты |
| GET | `/api/slots/{slot_id}` | Получить детали слота |
| POST | `/api/bookings` | Создать бронь |
| GET | `/api/bookings?phone=...` | Получить брони клиента |
| POST | `/api/bookings/{booking_id}/cancel` | Отменить бронь |

## Правила бронирования на backend

1. Backend является источником истины по свободным местам.
2. Слот блокируется через `SELECT ... FOR UPDATE`.
3. Если мест нет, backend возвращает `409 no_seats`.
4. Если прокатной экипировки не хватает, backend возвращает `409 no_equipment`.
5. Если с тем же телефоном уже есть активная бронь на слот, backend возвращает `409 active_booking_exists`.
6. Повторный POST с тем же `Idempotency-Key` возвращает уже созданную бронь.

## Ручная проверка

1. Запустить backend: `npm run backend:up`.
2. Запустить frontend: `npm start`.
3. Войти во вкладке «Профиль» через телефон и код `1111`.
4. Оформить бронь.
5. Проверить, что бронь появилась в «Моих бронях».
6. Открыть `http://localhost:8000/docs`.
7. Проверить `GET /api/bookings?phone=...`.
8. Отменить бронь через frontend.
9. Проверить, что статус изменился и места вернулись.

## Ограничения

- Реальной SMS-интеграции нет.
- Роли администратора и маршала остаются вне frontend-скоупа.
- Онлайн-оплата не реализована.
- Миграции Alembic добавлены как production-направление, но для простого запуска таблицы создаются автоматически.
