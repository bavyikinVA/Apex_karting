# APEX Karting — fullstack MVP записи на заезды

APEX Karting — учебное fullstack-приложение для самостоятельной записи клиентов на заезды картинг-центра. Клиент видит расписание, выбирает трассу, бронирует места, смотрит свои записи и отменяет бронь заранее.

Проект сделан как задание летней школы: требования, архитектура, фичи, тест-кейсы, баг-репорты и промпты лежат в `docs/`.

## Возможности

- просмотр ближайших заездов на 7 дней;
- фильтрация по дате, трассе и наличию свободных мест;
- подробная карточка заезда с ценой, маршалом, местом сбора и доступной экипировкой;
- вход по телефону через demo-код `1111`;
- профиль клиента;
- создание брони с защитой от повторной отправки;
- выбор количества участников и экипировки;
- просмотр активных, отменённых и завершённых броней;
- отмена активной брони заранее;
- стильный dark UI с крупной типографикой, карточками, bottom sheet и SVG-иконками;
- fallback в demo-режим, если API временно недоступен;
- unit-тесты бизнес-логики.

## Быстрый запуск через Docker Compose

В корне проекта выполните:

```bash
docker compose up -d --build
```

После запуска:

```text
Frontend: http://localhost:3000
API docs:  http://localhost:8000/docs
Health:    http://localhost:8000/health
```

Остановить контейнеры:

```bash
docker compose down
```

Остановить и удалить данные БД:

```bash
docker compose down -v
```

## Тесты frontend-логики

```bash
npm test
```

Ожидаемый результат:

```text
13 tests
13 pass
0 fail
```

## Demo-вход

В приложении откройте вкладку `Профиль`:

```text
Телефон: любой российский номер в формате +7
Код: 1111
```

После входа можно создавать брони и смотреть их во вкладке `Мои брони`.

## Структура проекта

```text
apex-karting/
├── docker-compose.yml
├── Dockerfile.frontend
├── README.md
├── index.html
├── styles.css
├── app.js
├── api.js
├── core.js
├── storage.js
├── icons.js
├── package.json
├── tests/
│   └── core.test.js
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── crud.py
│   │   ├── errors.py
│   │   └── seed.py
│   └── migrations/
└── docs/
    ├── 01-requirements.md
    ├── 02-architecture.md
    ├── 03-feature-01-slots-list.md
    ├── 04-feature-02-booking.md
    ├── 05-feature-03-my-bookings.md
    ├── 06-test-cases.md
    ├── 07-bug-01.md
    ├── 08-bug-02.md
    ├── 09-bug-03.md
    ├── 10-prompts.md
    └── 11-backend-plan.md
```

## Технический стек

Frontend:

- HTML;
- CSS;
- JavaScript без сборщика;
- SVG-иконки;
- localStorage fallback.

Server-side:

- Python;
- FastAPI;
- Pydantic;
- SQLAlchemy;
- PostgreSQL;
- Docker Compose.

## Основные API-эндпоинты

```text
POST /api/auth/request-code
POST /api/auth/confirm-code

GET  /api/profile
PATCH /api/profile

GET  /api/slots
GET  /api/slots/{slot_id}

POST /api/bookings
GET  /api/bookings?phone=...
POST /api/bookings/{booking_id}/cancel
```

## Что важно для проверки

1. Запустить проект через `docker compose up -d --build`.
2. Открыть `http://localhost:3000`.
3. Перейти во вкладку `Профиль` и войти по телефону с кодом `1111`.
4. Перейти во вкладку `Заезды`.
5. Открыть карточку доступного заезда.
6. Создать бронь.
7. Перейти во вкладку `Мои брони`.
8. Проверить, что бронь появилась.
9. Отменить бронь, если до старта больше 30 минут.
10. Проверить API в `http://localhost:8000/docs`.

## Ограничения учебного MVP

- SMS не отправляется реально, используется demo-код `1111`.
- Онлайн-оплата не реализована.
- Админка владельца и интерфейс маршала не входят в текущий frontend-скоуп.
- Уведомления и погодная интеграция оставлены для следующей версии.


## Исправления в текущей версии

- Убрана подпись `Найдено заездов: N` из клиентского интерфейса.
- Исправлена отмена брони в Docker-сценарии: frontend обращается к API через nginx reverse proxy по same-origin `/api`, поэтому больше не зависит от `localhost:8000` в браузере.
- Backend принимает отмену брони двумя способами: `POST /api/bookings/{booking_id}/cancel` и `DELETE /api/bookings/{booking_id}`.
- `POST /api/bookings/{booking_id}/cancel` теперь допускает пустое тело запроса.
- Demo-клиент после подтверждения телефона сохраняется через `commit`, поэтому профиль и брони стабильно доступны после входа.

## Проверка тестов

Frontend:

```bash
npm test
```

Backend:

```bash
cd backend
pip install -r requirements-dev.txt
cd ..
pytest
```

Ожидаемый результат текущей версии:

```text
Frontend: 13 tests passed
Backend: 14 tests passed, coverage 93%
```

## Перезапуск после правок

Чтобы применить nginx reverse proxy и обновлённый backend, пересоберите контейнеры:

```bash
docker compose down
docker compose up -d --build
```

После этого открывайте приложение через frontend:

```text
http://localhost:3000
```

API будет доступен и напрямую на `http://localhost:8000`, и через frontend-прокси на `http://localhost:3000/api/...`.

### Исправление v3

Если после предыдущего запуска в Docker volume остались старые demo-слоты, кнопка отмены могла получать ошибку, потому что брони были привязаны к уже прошедшим заездам. В v3 добавлен backend-сброс demo-данных `POST /api/demo/reset`: кнопка «Сбросить demo-данные» теперь пересоздаёт расписание на backend относительно текущей даты, а не только чистит localStorage.

Также улучшена обработка ошибок API: вместо общего `API недоступен или вернул ошибку` frontend показывает сообщение из backend, например ограничение поздней отмены.
