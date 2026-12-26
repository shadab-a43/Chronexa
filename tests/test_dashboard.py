
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_dashboard_page_loads():
    response = client.get("/dashboard")

    assert response.status_code == 200
    assert "Chronexa" in response.text
    assert "Today's Schedule" in response.text
    assert "Upcoming Deadlines" in response.text


def test_dashboard_settings_elements_are_present():
    response = client.get("/dashboard")

    assert response.status_code == 200
    assert 'id="settings-link"' in response.text
    assert 'id="settings-overlay"' in response.text
    assert 'id="settings-form"' in response.text
    assert 'id="name-input"' in response.text
    assert 'id="theme-select"' in response.text


def test_dashboard_personalization_elements_are_present():
    response = client.get("/dashboard")

    assert response.status_code == 200
    assert 'id="student-name"' in response.text
    assert 'id="student-greeting"' in response.text
    assert 'id="user-avatar"' in response.text


def test_dashboard_css_is_served():
    response = client.get("/static/css/dashboard.css")

    assert response.status_code == 200
    assert "main-content" in response.text
    assert "settings-modal" in response.text


def test_dashboard_javascript_is_served():
    response = client.get("/static/js/dashboard.js")

    assert response.status_code == 200
    assert "updateDate" in response.text
    assert "applyTheme" in response.text
    assert "applyName" in response.text
    assert "chronexa-theme" in response.text
    assert "chronexa-name" in response.text


def test_root_endpoint_remains_unchanged():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["message"] == "Welcome to Chronexa"


def test_health_endpoint_remains_unchanged():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
