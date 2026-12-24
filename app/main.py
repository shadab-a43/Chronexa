
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings


app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
)


# Handle HTTP exceptions.
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException,
):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "type": "HTTPException",
                "message": exc.detail,
            },
        },
        headers=exc.headers,
    )


# Handle request validation errors.
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": {
                "type": "ValidationError",
                "message": "Request validation failed.",
                "details": exc.errors(),
            },
        },
    )


# Handle unexpected server errors.
@app.exception_handler(Exception)
async def general_exception_handler(
    request: Request,
    exc: Exception,
):
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "type": "InternalServerError",
                "message": "An unexpected server error occurred.",
            },
        },
    )


@app.get("/", tags=["General"])
def root():
    return {
        "app": settings.APP_NAME,
        "message": "Welcome to Chronexa",
        "status": "running",
        "version": settings.APP_VERSION,
    }


@app.get("/health", tags=["General"])
def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
    }
