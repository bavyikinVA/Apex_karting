from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

ERROR_MESSAGES = {
    "slot_not_found": "Заезд не найден",
    "slot_unavailable": "Этот заезд уже недоступен",
    "no_seats": "Места на этот заезд закончились",
    "no_equipment": "Прокатной экипировки на всех участников не хватает",
    "active_booking_exists": "На этот заезд уже есть активная бронь с этим телефоном",
    "booking_not_found": "Бронь не найдена",
    "booking_not_active": "Бронь уже не активна",
    "late_cancel_forbidden": "До старта осталось меньше 30 минут. Для отмены свяжитесь с картинг-центром",
    "auth_code_invalid": "Неверный код подтверждения. Для demo используйте 1111",
    "client_not_found": "Клиент не найден",
    "validation_error": "Проверьте корректность данных",
    "server_error": "Что-то пошло не так. Попробуйте позже",
}


def build_error_response(code: str, status_code: int) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={"code": code, "message": ERROR_MESSAGES.get(code, ERROR_MESSAGES["server_error"])},
    )


async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    code = exc.detail if isinstance(exc.detail, str) else "server_error"
    return build_error_response(code, exc.status_code)


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"code": "validation_error", "message": ERROR_MESSAGES["validation_error"], "errors": exc.errors()},
    )
