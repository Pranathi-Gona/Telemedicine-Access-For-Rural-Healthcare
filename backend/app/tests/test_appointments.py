from datetime import date, timedelta


def _register_and_login_patient(client, email):
    client.post("/api/auth/register/patient", json={"full_name": "Booking Patient", "email": email, "password": "TestPass123"})
    resp = client.post("/api/auth/login", json={"email": email, "password": "TestPass123"})
    return resp.json()["data"]["access_token"]


def _register_doctor_and_verify(client, db_session, email):
    from app.models.doctor import Doctor, VerificationStatus
    client.post("/api/auth/register/doctor", json={
        "full_name": "Dr Booking Test", "email": email, "password": "TestPass123",
        "specialization": "General Physician",
    })
    doctor = db_session.query(Doctor).join(Doctor.user).filter_by(email=email).first()
    doctor.verification_status = VerificationStatus.VERIFIED
    db_session.commit()
    login_resp = client.post("/api/auth/login", json={"email": email, "password": "TestPass123"})
    return doctor.id, login_resp.json()["data"]["access_token"]


def test_double_booking_prevention_and_release_after_cancel(client, db_session):
    doctor_id, doctor_token = _register_doctor_and_verify(client, db_session, "dr.slot.test@example.com")
    patient_token = _register_and_login_patient(client, "slot.patient1@example.com")
    patient2_token = _register_and_login_patient(client, "slot.patient2@example.com")

    slot_date = (date.today() + timedelta(days=5)).isoformat()
    booking_payload = {"doctor_id": doctor_id, "appointment_date": slot_date, "appointment_time": "10:00:00", "reason": "Checkup"}

    first = client.post("/api/appointments", json=booking_payload, headers={"Authorization": f"Bearer {patient_token}"})
    assert first.status_code == 200
    appointment_id = first.json()["data"]["id"]

    # Same exact slot, a different patient — must be rejected while still active
    second = client.post("/api/appointments", json=booking_payload, headers={"Authorization": f"Bearer {patient2_token}"})
    assert second.status_code == 409

    cancel_resp = client.patch(f"/api/appointments/{appointment_id}/cancel", headers={"Authorization": f"Bearer {doctor_token}"})
    assert cancel_resp.status_code == 200

    # The exact same slot must now be bookable again — this is the Phase 5→12 fix,
    # guarded here so it can never silently regress.
    third = client.post("/api/appointments", json=booking_payload, headers={"Authorization": f"Bearer {patient2_token}"})
    assert third.status_code == 200