import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchMyProfile, updateMyProfile } from "../services/patients";

const FIELDS = [
  "full_name",
  "phone",
  "date_of_birth",
  "gender",
  "village",
  "district",
  "state",
  "address",
  "emergency_contact",
];
const FIELD_KEY = {
  full_name: "fullName",
  phone: "phone",
  date_of_birth: "dob",
  gender: "gender",
  village: "village",
  district: "district",
  state: "state",
  address: "address",
  emergency_contact: "emergencyContact",
};

function PatientProfile() {
  const { t } = useTranslation();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchMyProfile().then((res) => setForm(res.data));
  }, []);

  if (!form) return <p className="text-muted">…</p>;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await updateMyProfile(form);
      setMessage(t("patientProfile.saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 500 }}>
      <h1 className="fade-in-up">{t("patientProfile.title")}</h1>
      <form onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field} style={{ marginBottom: "var(--space-3)" }}>
            <label>{t(`patientProfile.${FIELD_KEY[field]}`)}</label>
            <br />
            <input
              name={field}
              type={field === "date_of_birth" ? "date" : "text"}
              value={form[field] || ""}
              onChange={handleChange}
              style={{ width: "100%", minHeight: "var(--touch-target-min)" }}
            />
          </div>
        ))}
        {message && <p className="text-success">{message}</p>}
        <button type="submit" disabled={saving}>
          {saving ? t("patientProfile.saving") : t("patientProfile.save")}
        </button>
      </form>
    </div>
  );
}

export default PatientProfile;
