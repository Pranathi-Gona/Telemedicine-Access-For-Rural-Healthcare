import io


def _login(client, email, password="TestPass123"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    return resp.json()["data"]["access_token"]


def test_upload_rejects_fake_pdf(client):
    client.post("/api/auth/register/patient", json={
        "full_name": "Record Patient", "email": "record.patient@example.com", "password": "TestPass123",
    })
    token = _login(client, "record.patient@example.com")

    fake_pdf = io.BytesIO(b"this is not really a pdf")
    resp = client.post(
        "/api/medical-records",
        files={"file": ("fake.pdf", fake_pdf, "application/pdf")},
        data={"record_type": "lab"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 400  # Phase 25's magic-byte check catches this


def test_unrelated_doctor_cannot_access_records(client, db_session):
    from app.models.doctor import Doctor, VerificationStatus

    client.post("/api/auth/register/patient", json={
        "full_name": "Isolated Patient", "email": "isolated.patient@example.com", "password": "TestPass123",
    })
    patient_token = _login(client, "isolated.patient@example.com")

    real_pdf = io.BytesIO(b"%PDF-1.4 fake but valid header")
    client.post(
        "/api/medical-records",
        files={"file": ("report.pdf", real_pdf, "application/pdf")},
        data={"record_type": "lab"},
        headers={"Authorization": f"Bearer {patient_token}"},
    )

    client.post("/api/auth/register/doctor", json={
        "full_name": "Dr Unrelated", "email": "dr.unrelated@example.com", "password": "TestPass123",
        "specialization": "Cardiologist",
    })
    doctor = db_session.query(Doctor).join(Doctor.user).filter_by(email="dr.unrelated@example.com").first()
    doctor.verification_status = VerificationStatus.VERIFIED
    db_session.commit()
    doctor_token = _login(client, "dr.unrelated@example.com")

    me_resp = client.get("/api/patients/me", headers={"Authorization": f"Bearer {patient_token}"})
    patient_id = me_resp.json()["data"]["id"]

    resp = client.get(f"/api/medical-records/patient/{patient_id}", headers={"Authorization": f"Bearer {doctor_token}"})
    assert resp.status_code == 403  # Phase 13's relationship rule