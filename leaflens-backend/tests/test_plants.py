from tests.conftest import auth_headers


def test_search_all_plants(client):
    resp = client.get("/api/plants/search")
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["data"]["count"] == 1
    assert body["data"]["results"][0]["commonName"] == "Garden Rose"


def test_search_by_query(client):
    resp = client.get("/api/plants/search?q=rose")
    assert resp.status_code == 200
    assert resp.get_json()["data"]["count"] == 1

    resp = client.get("/api/plants/search?q=nonexistent")
    assert resp.get_json()["data"]["count"] == 0


def test_get_plant_detail(client):
    resp = client.get("/api/plants/1")
    assert resp.status_code == 200
    plant = resp.get_json()["data"]["plant"]
    assert plant["scientificName"] == "Rosa x hybrida"
    assert "medicine" in plant


def test_get_plant_not_found(client):
    resp = client.get("/api/plants/999")
    assert resp.status_code == 404
    assert resp.get_json()["code"] == "NOT_FOUND"


def test_favorites_flow(client):
    headers = auth_headers(client)

    resp = client.post("/api/users/favorites", json={"plantId": 1}, headers=headers)
    assert resp.status_code == 201

    resp = client.get("/api/users/favorites", headers=headers)
    assert len(resp.get_json()["data"]["favorites"]) == 1

    resp = client.delete("/api/users/favorites/1", headers=headers)
    assert resp.status_code == 200

    resp = client.get("/api/users/favorites", headers=headers)
    assert len(resp.get_json()["data"]["favorites"]) == 0


def test_admin_route_blocked_for_regular_user(client):
    headers = auth_headers(client)
    resp = client.get("/api/admin/analytics", headers=headers)
    assert resp.status_code == 403
    assert resp.get_json()["code"] == "FORBIDDEN"


def test_predict_requires_image(client):
    resp = client.post("/api/plants/predict")
    assert resp.status_code == 400
    assert resp.get_json()["code"] == "VALIDATION_ERROR"
