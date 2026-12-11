def test_register_patient_success(client):
    resp = client.post("/api/auth/register/patient", json={
        "full_name": "Test Patient",
        "email": "test.patient1@example.com",
        "password": "TestPass123",
    })
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["user"]["role"] == "patient"


def test_register_patient_duplicate_email(client):
    payload = {"full_name": "Dup Patient", "email": "dup.patient@example.com", "password": "TestPass123"}
    first = client.post("/api/auth/register/patient", json=payload)
    assert first.status_code == 200
    second = client.post("/api/auth/register/patient", json=payload)
    assert second.status_code == 409


def test_login_wrong_password(client):
    client.post("/api/auth/register/patient", json={
        "full_name": "Login Test", "email": "login.test@example.com", "password": "CorrectPass123",
    })
    resp = client.post("/api/auth/login", json={"email": "login.test@example.com", "password": "WrongPass"})
    assert resp.status_code == 401


def test_login_success_and_me(client):
    client.post("/api/auth/register/patient", json={
        "full_name": "Me Test", "email": "me.test@example.com", "password": "CorrectPass123",
    })
    login_resp = client.post("/api/auth/login", json={"email": "me.test@example.com", "password": "CorrectPass123"})
    assert login_resp.status_code == 200
    token = login_resp.json()["data"]["access_token"]

    me_resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["data"]["email"] == "me.test@example.com"


def test_me_requires_auth(client):
    resp = client.get("/api/auth/me")
    assert resp.status_code in (401, 403)