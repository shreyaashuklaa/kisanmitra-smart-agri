from tests.conftest import register_and_login


def test_register_and_login_flow(client):
    headers = register_and_login(client, email="anita@agri.in", role="farmer")
    me_resp = client.get("/api/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.get_json()["user"]["email"] == "anita@agri.in"


def test_duplicate_email_rejected(client):
    register_and_login(client, email="dup@agri.in")
    resp = client.post(
        "/api/auth/register",
        json={"name": "Dup", "email": "dup@agri.in", "password": "password123"},
    )
    assert resp.status_code == 409


def test_invalid_login_rejected(client):
    resp = client.post(
        "/api/auth/login",
        json={"email": "nobody@agri.in", "password": "wrong"},
    )
    assert resp.status_code == 401
