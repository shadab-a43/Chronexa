
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.encoders import jsonable_encoder

from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.logging_config import setup_logging, logger
from app.routes.subjects import router as subjects_router
from app.routes.teachers import router as teachers_router
from app.routes.classrooms import router as classrooms_router
from app.routes.lectures import router as lectures_router
from app.routes.auth import router as auth_router
from app.routes.academic_classes import router as academic_classes_router
from app.routes.student_enrollments import router as student_enrollments_router

# Initialize application logging.
setup_logging()
logger.info("Chronexa application is initializing.")


# Configure frontend directories.
BASE_DIR = Path(__file__).resolve().parent

templates = Jinja2Templates(
    directory=str(BASE_DIR / "templates")
)


app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)


# Serve static frontend files.
app.mount(
    "/static",
    StaticFiles(directory=str(BASE_DIR / "static")),
    name="static",
)


# Register API routers.
app.include_router(subjects_router)
app.include_router(teachers_router)
app.include_router(classrooms_router)
app.include_router(lectures_router)
app.include_router(auth_router)
app.include_router(academic_classes_router)
app.include_router(student_enrollments_router)

# Add basic HTTP security headers.
@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = (
        "camera=(), microphone=(), geolocation=()"
    )

    return response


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
        content=jsonable_encoder({
            "success": False,
            "error": {
                "type": "ValidationError",
                "message": "Request validation failed.",
                "details": exc.errors(),
            },
        }),
    )


# Handle unexpected server errors.
@app.exception_handler(Exception)
async def general_exception_handler(
    request: Request,
    exc: Exception,
):
    logger.exception(
        "Unhandled server error on %s",
        request.url.path,
    )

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


# Existing root endpoint.
@app.get("/", tags=["General"])
def root():
    return {
        "app": settings.APP_NAME,
        "message": "Welcome to Chronexa",
        "status": "running",
        "version": settings.APP_VERSION,
    }


# Dashboard page.
@app.get("/dashboard", tags=["Dashboard"])
def dashboard(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={},
    )


# Existing health check endpoint.
@app.get("/health", tags=["General"])
def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
    }
