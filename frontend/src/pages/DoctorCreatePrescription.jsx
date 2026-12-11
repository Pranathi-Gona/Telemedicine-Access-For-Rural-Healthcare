import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { createPrescription } from "../services/prescriptions";

const emptyItem = () => ({
  medicine_name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
});

function DoctorCreatePrescription() {
  const { t } = useTranslation();
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [diagnosis, setDiagnosis] = useState("");
  const [instructions, setInstructions] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [items, setItems] = useState([emptyItem()]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateItem = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    setItems(next);
  };

  const addItem = () => setItems([...items, emptyItem()]);
  const removeItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const validItems = items.filter((i) => i.medicine_name.trim());
      await createPrescription(appointmentId, {
        diagnosis,
        instructions,
        follow_up: followUp,
        items: validItems,
      });
      navigate("/doctor/appointments");
    } catch (err) {
      setError(err.message || "Could not save prescription.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="fade-in-up">{t("doctorPrescription.title")}</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("doctorPrescription.diagnosisLabel")}</label>
          <br />
          <textarea
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            rows={2}
            style={{ width: "100%" }}
          />
        </div>

        <h3>{t("doctorPrescription.medicinesHeading")}</h3>
        {items.map((item, i) => (
          <div
            key={i}
            className="card"
            style={{ marginBottom: "var(--space-2)" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                gap: "var(--space-2)",
              }}
            >
              <input
                placeholder={t("doctorPrescription.medicineName")}
                value={item.medicine_name}
                onChange={(e) => updateItem(i, "medicine_name", e.target.value)}
              />
              <input
                placeholder={t("doctorPrescription.dosage")}
                value={item.dosage}
                onChange={(e) => updateItem(i, "dosage", e.target.value)}
              />
              <input
                placeholder={t("doctorPrescription.frequency")}
                value={item.frequency}
                onChange={(e) => updateItem(i, "frequency", e.target.value)}
              />
              <input
                placeholder={t("doctorPrescription.duration")}
                value={item.duration}
                onChange={(e) => updateItem(i, "duration", e.target.value)}
              />
              <input
                placeholder={t("doctorPrescription.instructions")}
                value={item.instructions}
                onChange={(e) => updateItem(i, "instructions", e.target.value)}
              />
            </div>
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => removeItem(i)}
                style={{
                  marginTop: "var(--space-2)",
                  backgroundColor: "var(--color-danger)",
                }}
              >
                {t("doctorPrescription.removeMedicine")}
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addItem}
          style={{ marginBottom: "var(--space-3)" }}
        >
          {t("doctorPrescription.addMedicine")}
        </button>

        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("doctorPrescription.instructionsLabel")}</label>
          <br />
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("doctorPrescription.followUpLabel")}</label>
          <br />
          <textarea
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            rows={2}
            style={{ width: "100%" }}
          />
        </div>

        {error && <p className="text-danger">{error}</p>}
        <button type="submit" disabled={saving}>
          {saving
            ? t("doctorPrescription.saving")
            : t("doctorPrescription.save")}
        </button>
      </form>
    </div>
  );
}

export default DoctorCreatePrescription;
