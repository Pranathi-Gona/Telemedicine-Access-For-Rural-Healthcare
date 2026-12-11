import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  fetchConsultationNotes,
  saveConsultationNotes,
} from "../services/consultations";

const FIELDS = [
  "symptoms",
  "observations",
  "diagnosis",
  "treatment",
  "follow_up",
  "additional_notes",
];

function DoctorConsultationNotes() {
  const { t } = useTranslation();
  const { appointmentId } = useParams();
  const [form, setForm] = useState({
    symptoms: "",
    observations: "",
    diagnosis: "",
    treatment: "",
    follow_up: "",
    additional_notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchConsultationNotes(appointmentId).then((res) => {
      if (res.data) setForm((prev) => ({ ...prev, ...res.data }));
    });
  }, [appointmentId]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await saveConsultationNotes(appointmentId, form);
      setMessage(t("doctorConsultationNotes.saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1>{t("doctorConsultationNotes.title")}</h1>
      <form onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field} style={{ marginBottom: "var(--space-3)" }}>
            <label>{t(`doctorConsultationNotes.${field}`)}</label>
            <br />
            <textarea
              name={field}
              value={form[field] || ""}
              onChange={handleChange}
              rows={2}
              style={{ width: "100%" }}
            />
          </div>
        ))}
        {message && <p className="text-success">{message}</p>}
        <button type="submit" disabled={saving}>
          {saving
            ? t("doctorConsultationNotes.saving")
            : t("doctorConsultationNotes.save")}
        </button>
      </form>
    </div>
  );
}

export default DoctorConsultationNotes;
