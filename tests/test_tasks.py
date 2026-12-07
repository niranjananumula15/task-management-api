
def register_and_login(client):
    client.post(
        "/users/register",
        json={
            "username": "testuser",
            "email": "testuser@example.com",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/auth/login",
        data={
            "username": "testuser@example.com",
            "password": "testpassword123"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def test_create_task(client):
    headers = register_and_login(client)

    response = client.post(
        "/tasks/",
        json={
            "title": "Learn Pytest",
            "description": "Practice testing FastAPI"
        },
        headers=headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Learn Pytest"
    assert data["description"] == "Practice testing FastAPI"
    assert data["is_completed"] is False


def test_get_tasks(client):
    headers = register_and_login(client)

    client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Python basics"
        },
        headers=headers
    )

    client.post(
        "/tasks/",
        json={
            "title": "Learn FastAPI",
            "description": "Build APIs"
        },
        headers=headers
    )

    response = client.get(
        "/tasks/",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 2
    assert len(data["items"]) == 2

    assert data["items"][0]["title"] == "Learn FastAPI"
    assert data["items"][1]["title"] == "Learn Python"


def test_get_single_task(client):
    headers = register_and_login(client)

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Learn SQLAlchemy",
            "description": "Understand ORM"
        },
        headers=headers
    )

    task_id = create_response.json()["id"]

    response = client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == task_id
    assert data["title"] == "Learn SQLAlchemy"
    assert data["description"] == "Understand ORM"
    assert data["is_completed"] is False


def test_update_task(client):
    headers = register_and_login(client)

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Python basics"
        },
        headers=headers
    )

    task_id = create_response.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Learn Advanced Python",
            "description": "Python advanced concepts",
            "is_completed": True
        },
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == task_id
    assert data["title"] == "Learn Advanced Python"
    assert data["description"] == "Python advanced concepts"
    assert data["is_completed"] is True


def test_delete_task(client):
    headers = register_and_login(client)

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Learn Docker",
            "description": "Understand containers"
        },
        headers=headers
    )

    task_id = create_response.json()["id"]

    response = client.delete(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Task deleted successfully"

    get_response = client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert get_response.status_code == 404


def test_user_cannot_access_another_users_task(client):
    user_a_headers = register_and_login(client)

    create_response = client.post(
        "/tasks/",
        json={
            "title": "User A private task",
            "description": "This belongs to User A"
        },
        headers=user_a_headers
    )

    task_id = create_response.json()["id"]

    client.post(
        "/users/register",
        json={
            "username": "testuser2",
            "email": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/auth/login",
        data={
            "username": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    user_b_token = login_response.json()["access_token"]

    user_b_headers = {
        "Authorization": f"Bearer {user_b_token}"
    }

    response = client.get(
        f"/tasks/{task_id}",
        headers=user_b_headers
    )

    assert response.status_code == 404

    assert response.json()["message"] == "Task not found"


def test_user_cannot_update_another_users_task(client):
    user_a_headers = register_and_login(client)

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Original Task",
            "description": "Belongs to User A"
        },
        headers=user_a_headers
    )

    task_id = create_response.json()["id"]

    client.post(
        "/users/register",
        json={
            "username": "testuser2",
            "email": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/auth/login",
        data={
            "username": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    user_b_headers = {
        "Authorization": f"Bearer {login_response.json()['access_token']}"
    }

    response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Hacked Task",
            "description": "Unauthorized modification",
            "is_completed": True
        },
        headers=user_b_headers
    )

    assert response.status_code == 404
    assert response.json()["message"] == "Task not found"

    verify_response = client.get(
        f"/tasks/{task_id}",
        headers=user_a_headers
    )

    assert verify_response.status_code == 200
    assert verify_response.json()["title"] == "Original Task"
    assert verify_response.json()["is_completed"] is False


def test_user_cannot_delete_another_users_task(client):
    user_a_headers = register_and_login(client)


    create_response = client.post(
        "/tasks/",
        json={
            "title": "Important Task",
            "description": "Must not be deleted by another user"
        },
        headers=user_a_headers
    )

    task_id = create_response.json()["id"]

    client.post(
        "/users/register",
        json={
            "username": "testuser2",
            "email": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/auth/login",
        data={
            "username": "testuser2@example.com",
            "password": "testpassword123"
        }
    )

    user_b_headers = {
        "Authorization": f"Bearer {login_response.json()['access_token']}"
    }

    response = client.delete(
        f"/tasks/{task_id}",
        headers=user_b_headers
    )

    assert response.status_code == 404
    assert response.json()["message"] == "Task not found"

    verify_response = client.get(
        f"/tasks/{task_id}",
        headers=user_a_headers
    )

    assert verify_response.status_code == 200
    assert verify_response.json()["title"] == "Important Task"


def test_unauthenticated_access_to_tasks(client):
    create_response = client.post(
        "/tasks/",
        json={
            "title": "Unauthorized Task",
            "description": "Should not be created"
        }
    )

    assert create_response.status_code == 401

    get_response = client.get("/tasks/")

    assert get_response.status_code == 401

    single_response = client.get("/tasks/1")

    assert single_response.status_code == 401

    update_response = client.put(
        "/tasks/1",
        json={"title": "Unauthorized Update"}
    )

    assert update_response.status_code == 401

    delete_response = client.delete("/tasks/1")

    assert delete_response.status_code == 401


def test_task_not_found(client):
    headers = register_and_login(client)

    get_response = client.get(
        "/tasks/99999",
        headers=headers
    )

    assert get_response.status_code == 404
    assert get_response.json()["message"] == "Task not found"

    update_response = client.put(
        "/tasks/99999",
        json={"title": "Updated Task"},
        headers=headers
    )

    assert update_response.status_code == 404

    delete_response = client.delete(
        "/tasks/99999",
        headers=headers
    )

    assert delete_response.status_code == 404


def test_filter_tasks_by_completion(client):
    headers = register_and_login(client)

    client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Python basics"
        },
        headers=headers
    )

    second_response = client.post(
        "/tasks/",
        json={
            "title": "Learn FastAPI",
            "description": "FastAPI basics"
        },
        headers=headers
    )

    second_task_id = second_response.json()["id"]

    client.put(
        f"/tasks/{second_task_id}",
        json={"is_completed": True},
        headers=headers
    )

    completed_response = client.get(
        "/tasks/?is_completed=true",
        headers=headers
    )

    assert completed_response.status_code == 200

    completed_data = completed_response.json()

    assert completed_data["total"] == 1
    assert completed_data["items"][0]["title"] == "Learn FastAPI"
    assert completed_data["items"][0]["is_completed"] is True

    pending_response = client.get(
        "/tasks/?is_completed=false",
        headers=headers
    )

    assert pending_response.status_code == 200

    pending_data = pending_response.json()

    assert pending_data["total"] == 1
    assert pending_data["items"][0]["title"] == "Learn Python"
    assert pending_data["items"][0]["is_completed"] is False


def test_search_tasks(client):
    headers = register_and_login(client)

    client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Programming fundamentals"
        },
        headers=headers
    )

    client.post(
        "/tasks/",
        json={
            "title": "Learn FastAPI",
            "description": "Build REST APIs"
        },
        headers=headers
    )

    client.post(
        "/tasks/",
        json={
            "title": "Learn PostgreSQL",
            "description": "Database management"
        },
        headers=headers
    )

    title_response = client.get(
        "/tasks/?search=Python",
        headers=headers
    )

    assert title_response.status_code == 200
    assert title_response.json()["total"] == 1
    assert title_response.json()["items"][0]["title"] == "Learn Python"

    description_response = client.get(
        "/tasks/?search=REST",
        headers=headers
    )

    assert description_response.status_code == 200
    assert description_response.json()["total"] == 1
    assert description_response.json()["items"][0]["title"] == "Learn FastAPI"


def test_sort_tasks(client):
    headers = register_and_login(client)

    for title in ["Python", "Docker", "FastAPI"]:
        client.post(
            "/tasks/",
            json={
                "title": title,
                "description": f"Learn {title}"
            },
            headers=headers
        )

    asc_response = client.get(
        "/tasks/?sort_by=title&sort_order=asc",
        headers=headers
    )

    assert asc_response.status_code == 200

    asc_titles = [
        task["title"]
        for task in asc_response.json()["items"]
    ]

    assert asc_titles == ["Docker", "FastAPI", "Python"]

    desc_response = client.get(
        "/tasks/?sort_by=title&sort_order=desc",
        headers=headers
    )

    assert desc_response.status_code == 200

    desc_titles = [
        task["title"]
        for task in desc_response.json()["items"]
    ]

    assert desc_titles == ["Python", "FastAPI", "Docker"]


def test_pagination(client):
    headers = register_and_login(client)

    for i in range(1, 6):
        client.post(
            "/tasks/",
            json={
                "title": f"Task {i}",
                "description": f"Description {i}"
            },
            headers=headers
        )

    first_response = client.get(
        "/tasks/?skip=0&limit=2",
        headers=headers
    )

    assert first_response.status_code == 200

    first_data = first_response.json()

    assert first_data["total"] == 5
    assert first_data["skip"] == 0
    assert first_data["limit"] == 2
    assert len(first_data["items"]) == 2

    second_response = client.get(
        "/tasks/?skip=2&limit=2",
        headers=headers
    )

    assert second_response.status_code == 200

    second_data = second_response.json()

    assert second_data["total"] == 5
    assert second_data["skip"] == 2
    assert second_data["limit"] == 2
    assert len(second_data["items"]) == 2

    first_ids = {
        task["id"] for task in first_data["items"]
    }

    second_ids = {
        task["id"] for task in second_data["items"]
    }

    assert first_ids.isdisjoint(second_ids)


def test_invalid_query_parameters(client):
    headers = register_and_login(client)

    response = client.get(
        "/tasks/?skip=-1",
        headers=headers
    )

    assert response.status_code == 422

    response = client.get(
        "/tasks/?limit=0",
        headers=headers
    )

    assert response.status_code == 422

    response = client.get(
        "/tasks/?limit=101",
        headers=headers
    )

    assert response.status_code == 422

    response = client.get(
        "/tasks/?sort_by=created_at",
        headers=headers
    )

    assert response.status_code == 422

    response = client.get(
        "/tasks/?sort_order=random",
        headers=headers
    )

    assert response.status_code == 422

    response = client.get(
        "/tasks/?search=",
        headers=headers
    )

    assert response.status_code == 422
