
def test_register_user(client):
    response = client.post(
        "/users/register",
        json={
            "username": "testuser1",
            "email": "testuser1@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["username"] == "testuser1"
    assert data["email"] == "testuser1@example.com"
    assert data["is_active"] is True

    assert "password" not in data
    assert "hashed_password" not in data

def test_register_duplicate_username(client):
    client.post(
        "/users/register",
        json={
            "username": "duplicateuser",
            "email": "first@example.com",
            "password": "TestPassword123"
        }
    )

    response = client.post(
        "/users/register",
        json={
            "username": "duplicateuser",
            "email": "second@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Username already exists"

def test_register_duplicate_email(client):
    client.post(
        "/users/register",
        json={
            "username": "firstuser",
            "email": "duplicate@example.com",
            "password": "TestPassword123"
        }
    )

    response = client.post(
        "/users/register",
        json={
            "username": "seconduser",
            "email": "duplicate@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Email already registered"

def test_register_missing_username(client):
    response = client.post(
        "/users/register",
        json={
            "email": "missinguser@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 422

def test_register_invalid_email(client):
    response = client.post(
        "/users/register",
        json={
            "username": "invalidemailuser",
            "email": "not-an-email",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 422

def test_register_missing_password(client):
    response = client.post(
        "/users/register",
        json={
            "username": "missingpassword",
            "email": "missingpassword@example.com"
        }
    )

    assert response.status_code == 422


def test_register_missing_password(client):
    response = client.post(
        "/users/register",
        json={
            "username": "missingpassword",
            "email": "missingpassword@example.com"
        }
    )

    assert response.status_code == 422

def test_register_empty_body(client):
    response = client.post(
        "/users/register",
        json={}
    )

    assert response.status_code == 422


def test_login_success(client):
    client.post(
        "/users/register",
        json={
            "username": "loginuser",
            "email": "loginuser@example.com",
            "password": "TestPassword123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "loginuser@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert len(data["access_token"]) > 0


def test_login_wrong_password(client):
    client.post(
        "/users/register",
        json={
            "username": "wrongpassuser",
            "email": "wrongpass@example.com",
            "password": "CorrectPassword123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "wrongpass@example.com",
            "password": "WrongPassword123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


def test_login_nonexistent_user(client):
    response = client.post(
        "/auth/login",
        data={
            "username": "unknown@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"
