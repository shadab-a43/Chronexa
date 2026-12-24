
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
