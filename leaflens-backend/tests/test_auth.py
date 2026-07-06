def test_register_success(client):
    resp = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "password123"},
    )
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["success"] is True
    assert body["data"]["user"]["email"] == "alice@example.com"
    assert "accessToken" in body["data"]


def test_register_weak_password(client):
    resp = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "123"},
    )
    assert resp.status_code == 400
    assert resp.get_json()["code"] == "VALIDATION_ERROR"


def test_register_duplicate_email(client):
    payload = {"name": "Alice", "email": "dup@example.com", "password": "password123"}
    client.post("/api/auth/register", json=payload)
    resp = client.post("/api/auth/register", json=payload)
    assert resp.status_code == 400
    assert resp.get_json()["code"] == "EMAIL_TAKEN"


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "password123"},
    )
    resp = client.post("/api/auth/login", json={"email": "bob@example.com", "password": "password123"})
    assert resp.status_code == 200
    assert "accessToken" in resp.get_json()["data"]


def test_login_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob2@example.com", "password": "password123"},
    )
    resp = client.post("/api/auth/login", json={"email": "bob2@example.com", "password": "wrongpass"})
    assert resp.status_code == 401
    assert resp.get_json()["code"] == "INVALID_CREDENTIALS"


def test_protected_route_requires_token(client):
    resp = client.get("/api/users/profile")
    assert resp.status_code == 401
