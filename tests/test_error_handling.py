
import logging

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.testclient import TestClient

from app.main import (
    app,
    general_exception_handler,
    validation_exception_handler,
)


def test_unknown_route_returns_structured_404():
    client = TestClient(app)

    response = client.get("/unknown")

    assert response.status_code == 404
    assert response.json()["success"] is False
    assert response.json()["error"]["type"] == "HTTPException"


def test_validation_error_returns_structured_response():
    test_app = FastAPI()

    test_app.add_exception_handler(
        RequestValidationError,
        validation_exception_handler,
    )

    @test_app.get("/items/{item_id}")
    def get_item(item_id: int):
        return {"item_id": item_id}

    client = TestClient(test_app)

    response = client.get("/items/invalid")

    assert response.status_code == 422
    assert response.json()["success"] is False
    assert response.json()["error"]["type"] == "ValidationError"
    assert "details" in response.json()["error"]


def test_unexpected_error_returns_safe_message():
    test_app = FastAPI()

    test_app.add_exception_handler(
        Exception,
        general_exception_handler,
    )

    @test_app.get("/error")
    def trigger_error():
        raise RuntimeError("Sensitive internal details")

    client = TestClient(
        test_app,
        raise_server_exceptions=False,
    )

    response = client.get("/error")

    assert response.status_code == 500
    assert response.json()["success"] is False
    assert response.json()["error"]["type"] == "InternalServerError"
    assert "Sensitive internal details" not in response.text


def test_unexpected_error_logs_full_exception(caplog):
    test_app = FastAPI()

    test_app.add_exception_handler(
        Exception,
        general_exception_handler,
    )

    @test_app.get("/logging-error")
    def trigger_logging_error():
        raise RuntimeError("Chronexa traceback verification")

    client = TestClient(
        test_app,
        raise_server_exceptions=False,
    )

    with caplog.at_level(logging.ERROR, logger="chronexa"):
        response = client.get("/logging-error")

    assert response.status_code == 500

    error_records = [
        record
        for record in caplog.records
        if record.name == "chronexa"
        and record.levelno == logging.ERROR
    ]

    assert error_records
    assert error_records[-1].exc_info is not None
    assert "Chronexa traceback verification" in caplog.text


def test_security_headers_are_present():
    client = TestClient(app)

    response = client.get("/")

    assert response.status_code == 200

    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert (
        response.headers["referrer-policy"]
        == "strict-origin-when-cross-origin"
    )
    assert (
        response.headers["permissions-policy"]
        == "camera=(), microphone=(), geolocation=()"
    )
