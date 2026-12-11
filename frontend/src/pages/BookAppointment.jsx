import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchDoctor, fetchDoctorSlots } from "../services/doctors";
import { bookAppointment } from "../services/appointments";

function BookAppointment() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch doctor details
  useEffect(() => {
    fetchDoctor(id)
      .then((res) => {
        setDoctor(res.data);
      })
      .catch((err) => {
        setError(err.message || "Failed to load doctor.");
      });
  }, [id]);

  // Fetch available slots when the selected date changes
  useEffect(() => {
    if (!date) {
      return;
    }

    fetchDoctorSlots(id, date)
      .then((res) => {
        setSlots(res.data);
      })
      .catch((err) => {
        setSlots([]);
        setError(err.message || "Failed to load available slots.");
      });
  }, [date, id]);

  // Handle date selection
  const handleDateChange = (e) => {
    const newDate = e.target.value;

    setDate(newDate);
    setSelectedTime("");
    setSlots(null);
    setError("");
  };

  // Handle appointment booking
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!date) {
      setError("Please select a date.");
      return;
    }

    if (!selectedTime) {
      setError("Please select an available time.");
      return;
    }

    setLoading(true);

    try {
      await bookAppointment({
        doctor_id: Number(id),
        appointment_date: date,
        appointment_time: selectedTime,
        reason,
      });

      navigate("/patient/appointments");
    } catch (err) {
      setError(err.message || "Booking failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) {
    return <p className="text-muted">…</p>;
  }

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h1 className="fade-in-up">
        {t("bookAppointment.title", {
          name: doctor.full_name,
        })}
      </h1>

      <form onSubmit={handleSubmit}>
        {/* Date */}
        <div style={{ marginBottom: "var(--space-3)" }}>
          <label htmlFor="appointment-date">
            {t("bookAppointment.dateLabel")}
          </label>
          <br />

          <input
            id="appointment-date"
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={date}
            onChange={handleDateChange}
            required
            style={{
              width: "100%",
              minHeight: "var(--touch-target-min)",
            }}
          />
        </div>

        {/* Available Slots */}
        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("bookAppointment.slotsHeading")}</label>

          {!date ? (
            <p className="text-muted">{t("bookAppointment.selectDateFirst")}</p>
          ) : slots === null ? (
            <p className="text-muted">…</p>
          ) : slots.length === 0 ? (
            <p className="text-muted">{t("bookAppointment.noSlots")}</p>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "var(--space-2)",
              }}
            >
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSelectedTime(s);
                    setError("");
                  }}
                  style={{
                    backgroundColor:
                      selectedTime === s
                        ? "var(--color-primary-dark)"
                        : "var(--color-primary)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Reason */}
        <div style={{ marginBottom: "var(--space-3)" }}>
          <label htmlFor="appointment-reason">
            {t("bookAppointment.reasonLabel")}
          </label>
          <br />

          <textarea
            id="appointment-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            style={{ width: "100%" }}
          />
        </div>

        {/* Error */}
        {error && <p className="text-danger">{error}</p>}

        {/* Submit */}
        <button type="submit" disabled={loading || !selectedTime}>
          {loading
            ? t("bookAppointment.submitting")
            : t("bookAppointment.submitButton")}
        </button>
      </form>
    </div>
  );
}

export default BookAppointment;
