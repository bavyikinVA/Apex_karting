# APEX Karting — fullstack MVP записи на заезды

APEX Karting — учебное fullstack-приложение для клиентской записи на заезды картинг-центра «Апекс». Клиент видит расписание на ближайшие дни, выбирает трассу, оформляет бронь, смотрит свои записи и отменяет бронь заранее.

Проект подготовлен под задание летней школы: требования, архитектура, реализованные фичи, тест-кейсы, баг-репорты, промпты и ревью по брифу находятся в `docs/`.

## Соответствие скоупу

По уточнению брифа текущая поставка ограничена ролью **Клиент** и API для клиентского приложения. Админка, интерфейс маршала, формирование расписания и внутренняя инфраструктура центра не входят в текущий скоуп.

В учебной реализации существующая инфраструктура имитируется FastAPI-backend с PostgreSQL и demo-данными. Слоты создаются seed-скриптом и потребляются клиентским приложением как read-only данные.

## Возможности

- просмотр заездов на ближайшие 7 дней;
- фильтрация по дате, типу трассы и наличию свободных мест;
- подробная карточка заезда: время, трасса, маршал, места, экипировка, адрес, место сбора и цена;
- вход по телефону через demo-код `1111`;
- просмотр и обновление профиля клиента;
- создание брони с `Idempotency-Key` от повторной отправки;
- выбор количества участников;
- выбор своей или прокатной экипировки;
- серверная проверка свободных картов и комплектов экипировки;
- просмотр активных, отменённых и завершённых броней;
- отмена активной брони, если до старта осталось не меньше 30 минут;
- отображение слотов, отменённых центром, с причиной отмены;
- запрет бронирования отменённого слота;
- сброс demo-данных через кнопку «Сбросить demo-данные» и endpoint `POST /api/demo/reset`;
- адаптивный dark UI для мобильного сценария;
- frontend unit-тесты бизнес-логики;
- backend API-тесты с покрытием выше 90%.

## Быстрый запуск через Docker Compose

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
## Demo-вход

Во вкладке `Профиль`:

```text
Телефон: любой российский номер в формате +7
Код: 1111
```

После входа можно создавать брони и смотреть их во вкладке `Мои брони`.

## Тесты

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

Проверенный результат для актуального архива:

```text
Frontend: 13 passed
Backend: 16 passed
Backend coverage: 92%
```

## Основные API-эндпоинты

```text
GET    /health

POST   /api/auth/request-code
POST   /api/auth/confirm-code

GET    /api/profile?phone=...
PATCH  /api/profile?phone=...

GET    /api/slots
GET    /api/slots/{slot_id}

POST   /api/bookings
GET    /api/bookings?phone=...
POST   /api/bookings/{booking_id}/cancel
DELETE /api/bookings/{booking_id}

POST   /api/demo/reset
```

## Структура проекта

```text
apex_kart/
├── docker-compose.yml
├── Dockerfile.frontend
├── nginx.conf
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
│   ├── README.md
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── pytest.ini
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
│   └── tests/
│       ├── conftest.py
│       └── test_api.py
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
    ├── 11-backend-plan.md
    └── 12-review-against-brief.md
```

## Технический стек

Frontend:

- HTML;
- CSS;
- JavaScript без сборщика;
- SVG-иконки;
- Node.js test runner для unit-тестов;
- nginx reverse proxy для `/api` в Docker-сценарии.

Backend:

- Python;
- FastAPI;
- Pydantic;
- SQLAlchemy;
- PostgreSQL;
- pytest;
- pytest-cov;
- Docker Compose.

## Проверочный сценарий

1. Запустить проект через `docker compose up -d --build`.
2. Открыть `http://localhost:3000`.
3. Перейти во вкладку `Профиль`.
4. Войти по телефону и коду `1111`.
5. Перейти во вкладку `Заезды`.
6. Открыть карточку доступного заезда.
7. Выбрать количество участников и экипировку.
8. Создать бронь.
9. Перейти во вкладку `Мои брони`.
10. Проверить, что бронь появилась.
11. Отменить бронь, если до старта больше 30 минут.
12. Проверить, что статус брони изменился на отменённый.

## Ограничения текущего MVP

- реальная SMS-отправка не используется, применяется demo-код `1111`;
- онлайн-оплата не входит в текущий MVP;
- админка владельца и интерфейс маршала находятся вне текущего клиентского скоупа;
- создание, редактирование и отмена слотов центром выполняются существующей инфраструктурой и не реализуются в клиентском приложении;
- погодная интеграция и push-уведомления не реализованы в текущем учебном приложении.