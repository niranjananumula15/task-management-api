from fastapi.testclient import TestClient

from app.main import app
from app.database import get_db

import pytest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, DATABASE_URL

from app.models.user import User
from app.models.task import Task

TEST_DATABASE_URL = DATABASE_URL.set(
    database="task_management_test_db"
)

test_engine = create_engine(TEST_DATABASE_URL)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine
)


@pytest.fixture(scope="session")
def setup_database():
    Base.metadata.create_all(bind=test_engine)

    yield

    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


@pytest.fixture
def db(setup_database):
    connection = test_engine.connect()
    transaction = connection.begin()

    TestSession = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=connection
    )

    session = TestSession()

    yield session

    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()