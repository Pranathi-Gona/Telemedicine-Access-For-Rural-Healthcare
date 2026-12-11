import os

# Point the app at the TEST database before any app module is imported —
# settings.py reads DATABASE_URL at import time.
os.environ["DATABASE_URL"] = os.getenv(
    "DATABASE_URL_TEST",
    "mysql+pymysql://tn_app:ChangeThisPassword123!@localhost:3306/telemedicine_nabha_test",
)
os.environ.setdefault("JWT_SECRET", "test-secret-key-not-for-production-use")
os.environ.setdefault("FRONTEND_ORIGIN", "http://localhost:5173")

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.database.database import Base, get_db
import app.models  # noqa: F401 — registers every model with Base.metadata
from app.main import app

engine = create_engine(os.environ["DATABASE_URL"])
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def db_session():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client():
    def override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    app.state.limiter.enabled = False  # Phase 25's rate limits would otherwise trip during rapid test runs
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()