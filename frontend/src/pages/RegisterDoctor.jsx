import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registerDoctorRequest } from "../services/auth";
import { useAuth } from "../context/useAuth";

const FIELDS = [
  "full_name",
  "email",
  "password",
  "specialization",
  "qualification",
  "experience_years",
  "consultation_fee",
];
const FIELD_KEY = {
  full_name: "fullName",
  email: "email",
  password: "password",
  specialization: "specialization",
  qualification: "qualification",
  experience_years: "experienceYears",
  consultation_fee: "consultationFee",
};

function RegisterDoctor() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    specialization: "",
    qualification: "",
    experience_years: "",
    consultation_fee: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        experience_years: form.experience_years
          ? Number(form.experience_years)
          : null,
        consultation_fee: form.consultation_fee
          ? Number(form.consultation_fee)
          : null,
      };
      const response = await registerDoctorRequest(payload);
      const { access_token, user } = response.data;
      setSession(access_token, user);
      navigate("/doctor/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h2>{t("registerDoctor.title")}</h2>
      <p className="text-muted">{t("registerDoctor.notice")}</p>
      <form onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field} style={{ marginBottom: "var(--space-3)" }}>
            <label>{t(`registerDoctor.${FIELD_KEY[field]}`)}</label>
            <br />
            <input
              name={field}
              type={
                field === "password"
                  ? "password"
                  : field === "email"
                    ? "email"
                    : field.includes("year") || field.includes("fee")
                      ? "number"
                      : "text"
              }
              value={form[field]}
              onChange={handleChange}
              required={[
                "full_name",
                "email",
                "password",
                "specialization",
              ].includes(field)}
              style={{ width: "100%", minHeight: "var(--touch-target-min)" }}
            />
          </div>
        ))}
        {error && <p className="text-danger">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading
            ? t("registerDoctor.submitting")
            : t("registerDoctor.submit")}
        </button>
      </form>
    </div>
  );
}

export default RegisterDoctor;
