
from app.database.connection import SessionLocal, engine, get_db


def test_database_engine_is_configured():
    assert engine is not None
    assert engine.url.database == "./chronexa.db"


def test_database_session_connects():
    db = SessionLocal()

    try:
        connection = db.connection()
        assert connection is not None
    finally:
        db.close()


def test_get_db_closes_session(monkeypatch):
    import app.database.connection as database

    class FakeSession:
        closed = False

        def close(self):
            self.closed = True

    fake_db = FakeSession()

    monkeypatch.setattr(
        database,
        "SessionLocal",
        lambda: fake_db,
    )

    generator = get_db()
    db = next(generator)

    assert db is fake_db
    assert not db.closed

    try:
        next(generator)
    except StopIteration:
        pass

    assert db.closed
