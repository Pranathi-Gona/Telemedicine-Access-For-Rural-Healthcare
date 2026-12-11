import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchMyDoctorProfile,
  updateMyDoctorProfile,
} from "../services/doctors";
import { geocode } from "../utils/geo";

const FIELDS = [
  "bio",
  "qualification",
  "experience_years",
  "languages",
  "consultation_fee",
  "clinic_name",
  "clinic_address",
];
const FIELD_KEY = {
  bio: "bio",
  qualification: "qualification",
  experience_years: "experienceYears",
  languages: "languages",
  consultation_fee: "consultationFee",
  clinic_name: "clinicName",
  clinic_address: "clinicAddress",
};

const toNumberOrNull = (v) => (v === "" || v == null ? null : Number(v));

function DoctorProfileEdit() {
  const { t } = useTranslation();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [coordMessage, setCoordMessage] = useState("");

  useEffect(() => {
    fetchMyDoctorProfile().then((res) => setForm(res.data));
  }, []);

  if (!form) return <p className="text-muted">…</p>;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const useCurrentLocation = () => {
    setCoordMessage("");
    if (!("geolocation" in navigator)) {
      setCoordMessage(t("location.unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        })),
      (err) =>
        setCoordMessage(
          t(
            err.code === 1
              ? "location.denied"
              : err.code === 3
                ? "location.timeout"
                : "location.unavailable",
          ),
        ),
      { timeout: 10000 },
    );
  };

  const lookupAddress = async () => {
    setCoordMessage("");
    try {
      const found = await geocode(form.clinic_address || "");
      if (found.length === 0) {
        setCoordMessage(t("doctorProfileEdit.lookupNone"));
        return;
      }
      setForm((f) => ({
        ...f,
        latitude: found[0].lat.toFixed(6),
        longitude: found[0].lng.toFixed(6),
      }));
      setCoordMessage(
        t("doctorProfileEdit.lookupFound", { name: found[0].label }),
      );
    } catch {
      setCoordMessage(t("location.serviceError"));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await updateMyDoctorProfile({
        bio: form.bio,
        qualification: form.qualification,
        languages: form.languages,
        clinic_name: form.clinic_name,
        clinic_address: form.clinic_address,
        experience_years: toNumberOrNull(form.experience_years),
        consultation_fee: toNumberOrNull(form.consultation_fee),
        latitude: toNumberOrNull(form.latitude),
        longitude: toNumberOrNull(form.longitude),
      });
      setMessage(t("doctorProfileEdit.saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 520 }}>
      <h1>{t("doctorProfileEdit.title")}</h1>
      <p className="text-muted">
        {t("doctorProfileEdit.verificationLabel")}: {form.verification_status}
      </p>
      <form onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field} style={{ marginBottom: "var(--space-3)" }}>
            <label htmlFor={`dp-${field}`}>
              {t(`doctorProfileEdit.${FIELD_KEY[field]}`)}
            </label>
            <br />
            {field === "bio" ? (
              <textarea
                id={`dp-${field}`}
                name={field}
                value={form[field] || ""}
                onChange={handleChange}
                rows={3}
                style={{ width: "100%" }}
              />
            ) : (
              <input
                id={`dp-${field}`}
                name={field}
                type={
                  field.includes("year") || field.includes("fee")
                    ? "number"
                    : "text"
                }
                value={form[field] ?? ""}
                onChange={handleChange}
                style={{ width: "100%", minHeight: "var(--touch-target-min)" }}
              />
            )}
          </div>
        ))}

        <p className="text-muted">
          {t("doctorProfileEdit.locationPrivacyNote")}
        </p>
        <div
          style={{
            display: "flex",
            gap: "var(--space-3)",
            flexWrap: "wrap",
            marginBottom: "var(--space-2)",
          }}
        >
          <div>
            <label htmlFor="dp-lat">{t("doctorProfileEdit.latitude")}</label>
            <br />
            <input
              id="dp-lat"
              name="latitude"
              type="number"
              step="any"
              value={form.latitude ?? ""}
              onChange={handleChange}
              style={{ minHeight: "var(--touch-target-min)" }}
            />
          </div>
          <div>
            <label htmlFor="dp-lng">{t("doctorProfileEdit.longitude")}</label>
            <br />
            <input
              id="dp-lng"
              name="longitude"
              type="number"
              step="any"
              value={form.longitude ?? ""}
              onChange={handleChange}
              style={{ minHeight: "var(--touch-target-min)" }}
            />
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            flexWrap: "wrap",
            marginBottom: "var(--space-3)",
          }}
        >
          <button type="button" onClick={useCurrentLocation}>
            {t("doctorProfileEdit.useCurrentLocation")}
          </button>
          <button
            type="button"
            onClick={lookupAddress}
            disabled={!form.clinic_address}
          >
            {t("doctorProfileEdit.lookupAddress")}
          </button>
        </div>
        {coordMessage && (
          <p role="status" className="text-muted">
            {coordMessage}
          </p>
        )}

        {message && <p className="text-success">{message}</p>}
        <button type="submit" disabled={saving}>
          {saving ? t("doctorProfileEdit.saving") : t("doctorProfileEdit.save")}
        </button>
      </form>
    </div>
  );
}

export default DoctorProfileEdit;
