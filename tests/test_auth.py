
from datetime import timedelta

from app.security import create_access_token


def register_and_login(client):
    client.post(
        "/users/register",
        json={
            "username": "authtestuser",
            "email": "authtest@example.com",
            "password": "TestPassword123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "authtest@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 200

    return response.json()["access_token"]


def test_access_me_with_valid_token(client):
    token = register_and_login(client)

    response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200
    assert response.json()["username"] == "authtestuser"
    assert response.json()["email"] == "authtest@example.com"


def test_access_me_without_token(client):
    response = client.get("/auth/me")

    assert response.status_code == 401


def test_access_me_with_invalid_token(client):
    response = client.get(
        "/auth/me",
        headers={
            "Authorization": "Bearer invalid.token.here"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token"


def test_access_me_with_expired_token(client):
    expired_token = create_access_token(
        data={"sub": "1"},
        expires_delta=timedelta(seconds=-1)
    )

    response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {expired_token}"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token"
