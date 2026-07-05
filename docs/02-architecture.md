# Задача 2. Архитектурный план и схема данных

## Цель

Описать архитектуру актуального MVP для клиентской записи на заезды картинг-центра «Апекс»: frontend, клиентский API, серверную модель данных, основные бизнес-правила и матрицу ошибок.

## Контекст и границы

По уточнению брифа текущая поставка включает только:

1. клиентское приложение;
2. API для клиентского приложения.

В скоуп не входят:

- админка владельца;
- интерфейс маршала;
- создание и редактирование расписания;
- назначение маршалов;
- управление парком картов;
- внутренняя реализация существующей инфраструктуры центра.

В учебном проекте существующая инфраструктура имитируется FastAPI-backend с PostgreSQL и demo-данными. Для клиентского приложения слоты являются read-only ресурсом.

## Общая архитектура

```text
Browser / Mobile Web
        │
        ▼
Frontend: HTML + CSS + JS
        │
        │ same-origin /api
        ▼
Nginx reverse proxy
        │
        ▼
FastAPI backend
        │
        ▼
PostgreSQL
```

## Компоненты

| Компонент | Назначение |
| --- | --- |
| `index.html` | Структура клиентского интерфейса. |
| `styles.css` | Адаптивная dark-тема и мобильная верстка. |
| `app.js` | DOM, состояние интерфейса, обработчики действий пользователя. |
| `api.js` | Клиент для HTTP-запросов к backend. |
| `core.js` | Чистая бизнес-логика frontend: фильтры, расчёты, валидация, отмена. |
| `storage.js` | Работа с локальным состоянием и fallback-данными. |
| `icons.js` | SVG-иконки интерфейса. |
| `nginx.conf` | Проксирование `/api` из frontend-контейнера в backend. |
| `backend/app/main.py` | FastAPI endpoints. |
| `backend/app/crud.py` | Бизнес-операции backend. |
| `backend/app/models.py` | SQLAlchemy-модели. |
| `backend/app/schemas.py` | Pydantic-схемы API. |
| `backend/app/errors.py` | Единый формат ошибок. |
| `backend/app/seed.py` | Demo-данные расписания. |

## Разделение ответственности

### Frontend

Frontend отвечает за:

- отображение списка слотов;
- применение пользовательских фильтров;
- отображение карточки заезда;
- форму бронирования;
- отображение профиля;
- отображение списка броней;
- отправку запросов к API;
- показ понятных ошибок пользователю.

Frontend не является источником истины по свободным местам. Проверки на клиенте нужны для удобства, но окончательное решение принимает backend.

### Backend

Backend отвечает за:

- demo-авторизацию клиента;
- хранение профиля клиента;
- выдачу слотов;
- создание брони;
- защиту от повторного создания брони через `Idempotency-Key`;
- проверку свободных картов;
- проверку доступности прокатной экипировки;
- проверку активной брони клиента на выбранный слот;
- отмену брони;
- возврат мест и экипировки при отмене;
- единый формат ошибок.

### PostgreSQL

PostgreSQL хранит:

- клиентов;
- трассы;
- маршалов;
- слоты;
- бронирования.

## Основные сценарии

### Просмотр слотов

```text
Пользователь открывает вкладку «Заезды»
        │
        ▼
Frontend вызывает GET /api/slots
        │
        ▼
Backend возвращает слоты на ближайшие 7 дней
        │
        ▼
Frontend отображает карточки слотов
```

По умолчанию API отдаёт слоты от текущего момента до текущего момента + 7 дней.

### Бронирование

```text
Пользователь выбирает слот
        │
        ▼
Заполняет имя, телефон, количество участников и экипировку
        │
        ▼
Frontend отправляет POST /api/bookings с Idempotency-Key
        │
        ▼
Backend блокирует слот, проверяет ресурсы и создаёт бронь
        │
        ▼
Frontend показывает бронь в разделе «Мои брони»
```

### Отмена брони

```text
Пользователь нажимает «Отменить бронь»
        │
        ▼
Frontend отправляет POST /api/bookings/{booking_id}/cancel
        │
        ▼
Backend блокирует бронь и слот отдельными запросами
        │
        ▼
Backend проверяет правило 30 минут
        │
        ▼
Backend меняет статус брони и возвращает ресурсы в слот
        │
        ▼
Frontend обновляет список броней
```

## API-контракт

### Auth

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| POST | `/api/auth/request-code` | Запрос demo-кода. |
| POST | `/api/auth/confirm-code` | Подтверждение demo-кода `1111`. |

### Profile

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| GET | `/api/profile?phone=...` | Получить профиль клиента. |
| PATCH | `/api/profile?phone=...` | Обновить имя клиента. |

### Slots

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| GET | `/api/slots` | Получить список слотов. |
| GET | `/api/slots/{slot_id}` | Получить детали слота. |

Параметры `GET /api/slots`:

| Параметр | Тип | Описание |
| --- | --- | --- |
| `date_from` | datetime/null | Начало периода. |
| `date_to` | datetime/null | Конец периода. |
| `track_type` | `short` / `long` / null | Тип трассы. |
| `only_available` | boolean | Показывать только доступные слоты. |

### Bookings

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| POST | `/api/bookings` | Создать бронь. |
| GET | `/api/bookings?phone=...` | Получить брони клиента. |
| POST | `/api/bookings/{booking_id}/cancel` | Отменить бронь. |
| DELETE | `/api/bookings/{booking_id}` | Отменить бронь альтернативным методом. |

### Demo

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| POST | `/api/demo/reset` | Пересоздать demo-данные. |

## Схема данных

### Client

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | string | Идентификатор клиента. |
| `name` | string | Имя клиента. |
| `phone` | string | Телефон клиента. |
| `created_at` | datetime | Дата создания. |

### Track

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | string | Идентификатор трассы. |
| `name` | string | Название трассы. |
| `type` | enum | `short` или `long`. |
| `difficulty` | enum | `beginner` или `experienced`. |
| `capacity_cap` | integer | Ограничение вместимости конфигурации. |
| `description` | string | Описание трассы. |

### Marshal

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | string | Идентификатор маршала. |
| `name` | string | Имя маршала. |

### Slot

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | string | Идентификатор слота. |
| `track_id` | string | Ссылка на трассу. |
| `marshal_id` | string | Ссылка на маршала. |
| `start_at` | datetime | Время старта. |
| `duration_minutes` | integer | Длительность заезда. |
| `briefing_minutes` | integer | Длительность инструктажа. |
| `total_karts` | integer | Всего картов на слот. |
| `free_karts` | integer | Свободные карты. |
| `total_rental_equipment` | integer | Всего комплектов прокатной экипировки. |
| `free_rental_equipment` | integer | Свободные комплекты прокатной экипировки. |
| `price` | integer | Цена участия без проката. |
| `rental_equipment_price` | integer | Цена прокатной экипировки на участника. |
| `address` | string | Адрес центра. |
| `meeting_point` | string | Место сбора. |
| `status` | enum | `scheduled`, `cancelled`, `completed`. |
| `cancel_reason` | string/null | Причина отмены центром. |

### Booking

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | string | Идентификатор брони. |
| `code` | string | Код брони формата `APX-123456`. |
| `idempotency_key` | string/null | Ключ идемпотентности. |
| `slot_id` | string | Ссылка на слот. |
| `client_id` | string | Ссылка на клиента. |
| `participants_count` | integer | Количество участников. |
| `equipment_option` | enum | `own` или `rental`. |
| `price_total` | integer | Итоговая стоимость. |
| `status` | enum | Статус брони. |
| `created_at` | datetime | Дата создания. |
| `cancelled_at` | datetime/null | Дата отмены. |
| `cancel_reason` | string/null | Причина отмены. |

Статусы брони:

| Статус | Описание |
| --- | --- |
| `active` | Бронь активна. |
| `completed` | Заезд завершён. |
| `cancelled_by_client` | Бронь отменена клиентом. |
| `cancelled_by_center` | Заезд отменён центром. |

## ERD

```mermaid
erDiagram
    Client ||--o{ Booking : creates
    Slot ||--o{ Booking : contains
    Track ||--o{ Slot : defines
    Marshal ||--o{ Slot : leads

    Client {
        string id PK
        string name
        string phone
        datetime created_at
    }

    Track {
        string id PK
        string name
        string type
        string difficulty
        int capacity_cap
        string description
    }

    Marshal {
        string id PK
        string name
    }

    Slot {
        string id PK
        string track_id FK
        string marshal_id FK
        datetime start_at
        int duration_minutes
        int briefing_minutes
        int total_karts
        int free_karts
        int total_rental_equipment
        int free_rental_equipment
        int price
        int rental_equipment_price
        string address
        string meeting_point
        string status
        string cancel_reason
    }

    Booking {
        string id PK
        string code
        string idempotency_key
        string slot_id FK
        string client_id FK
        int participants_count
        string equipment_option
        int price_total
        string status
        datetime created_at
        datetime cancelled_at
        string cancel_reason
    }
```

## Бизнес-правила

| ID | Правило |
| --- | --- |
| BR-1 | Клиент видит слоты на ближайшие 7 дней по умолчанию. |
| BR-2 | Слот можно бронировать только в статусе `scheduled`. |
| BR-3 | Количество участников должно быть от 1 до количества свободных картов. |
| BR-4 | При выборе прокатной экипировки свободных комплектов должно хватать на всех участников. |
| BR-5 | У клиента не может быть двух активных броней на один и тот же слот. |
| BR-6 | Повторный запрос с тем же `Idempotency-Key` возвращает ранее созданную бронь. |
| BR-7 | Клиент может отменить только активную бронь. |
| BR-8 | Клиентская отмена разрешена, если до старта осталось не меньше 30 минут. |
| BR-9 | При отмене брони свободные карты и прокатная экипировка возвращаются в слот. |
| BR-10 | Бронь не удаляется физически, а получает статус `cancelled_by_client`. |
| BR-11 | Слот, отменённый центром, отображается с причиной отмены и недоступен для повторной записи. |

## Матрица ошибок

| Ситуация | HTTP / код | Сообщение клиента |
| --- | --- | --- |
| Клиент не найден | `404 client_not_found` | Клиент не найден. Войдите по телефону. |
| Слот не найден | `404 slot_not_found` | Заезд не найден. |
| Бронь не найдена | `404 booking_not_found` | Бронь не найдена. |
| Слот отменён или недоступен | `410 slot_unavailable` | Этот заезд недоступен для бронирования. |
| Недостаточно мест | `409 no_seats` | К сожалению, места на этот заезд уже закончились. |
| Недостаточно экипировки | `409 no_equipment` | Прокатной экипировки на всех участников не хватает. |
| Уже есть активная бронь | `409 active_booking_exists` | У клиента уже есть активная бронь на этот заезд. |
| Бронь не активна | `400 booking_not_active` | Эту бронь уже нельзя отменить. |
| Поздняя отмена | `403 late_cancel_forbidden` | До старта осталось меньше 30 минут. Для отмены свяжитесь с картинг-центром. |
| Ошибка валидации | `422 validation_error` | Проверьте заполненные поля. |

## Тестовое покрытие архитектурных решений

| Проверяемая область | Где покрыта |
| --- | --- |
| Фильтрация и расчёт стоимости | `tests/core.test.js` |
| Валидация frontend-формы | `tests/core.test.js` |
| Auth/profile API | `backend/tests/test_api.py` |
| Список и детали слотов | `backend/tests/test_api.py` |
| Создание брони | `backend/tests/test_api.py` |
| Idempotency | `backend/tests/test_api.py` |
| Ошибки `no_seats` и `no_equipment` | `backend/tests/test_api.py` |
| Запрет бронирования отменённого слота | `backend/tests/test_api.py` |
| Отмена брони и возврат ресурсов | `backend/tests/test_api.py` |
| Поздняя отмена | `backend/tests/test_api.py` |
| Сброс demo-данных | `backend/tests/test_api.py` |
