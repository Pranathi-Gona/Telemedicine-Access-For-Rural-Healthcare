import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchMyAvailability,
  addAvailability,
  deleteAvailability,
} from "../services/doctors";

const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function DoctorAvailability() {
  const { t } = useTranslation();
  const [slots, setSlots] = useState(null);
  const [dayOfWeek, setDayOfWeek] = useState("0");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [duration, setDuration] = useState("30");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => fetchMyAvailability().then((res) => setSlots(res.data));
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await addAvailability({
        day_of_week: Number(dayOfWeek),
        start_time: startTime,
        end_time: endTime,
        slot_duration_minutes: Number(duration),
      });
      setStartTime("");
      setEndTime("");
      await load();
    } catch (err) {
      setError(err.message || "Could not add slot.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteAvailability(id);
    await load();
  };

  return (
    <div>
      <h1 className="fade-in-up">{t("doctorAvailability.title")}</h1>

      <form
        onSubmit={handleAdd}
        className="card"
        style={{
          display: "flex",
          gap: "var(--space-3)",
          flexWrap: "wrap",
          alignItems: "flex-end",
          marginBottom: "var(--space-4)",
        }}
      >
        <div>
          <label>{t("doctorAvailability.dayLabel")}</label>
          <br />
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            style={{ minHeight: "var(--touch-target-min)" }}
          >
            {DAY_KEYS.map((key, i) => (
              <option key={key} value={i}>
                {t(`doctorAvailability.day_${key}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>{t("doctorAvailability.startLabel")}</label>
          <br />
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
            style={{ minHeight: "var(--touch-target-min)" }}
          />
        </div>
        <div>
          <label>{t("doctorAvailability.endLabel")}</label>
          <br />
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
            style={{ minHeight: "var(--touch-target-min)" }}
          />
        </div>
        <div>
          <label>{t("doctorAvailability.durationLabel")}</label>
          <br />
          <input
            type="number"
            min="10"
            step="5"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            style={{ minHeight: "var(--touch-target-min)", width: 90 }}
          />
        </div>
        {error && <p className="text-danger">{error}</p>}
        <button type="submit" disabled={saving}>
          {t("doctorAvailability.addButton")}
        </button>
      </form>

      {slots === null ? (
        <p className="text-muted">…</p>
      ) : slots.length === 0 ? (
        <p className="state-message">{t("doctorAvailability.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          {slots.map((s) => (
            <div
              key={s.id}
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>
                {t(`doctorAvailability.day_${DAY_KEYS[s.day_of_week]}`)}:{" "}
                {s.start_time}–{s.end_time} ({s.slot_duration_minutes} min)
              </span>
              <button onClick={() => handleDelete(s.id)}>
                {t("doctorAvailability.removeButton")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorAvailability;
