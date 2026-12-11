import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registerPatientRequest } from "../services/auth";
import { useAuth } from "../context/useAuth";

const FIELDS = [
  "full_name",
  "email",
  "password",
  "phone",
  "village",
  "district",
  "state",
];
const FIELD_KEY = {
  full_name: "fullName",
  email: "email",
  password: "password",
  phone: "phone",
  village: "village",
  district: "district",
  state: "state",
};

function RegisterPatient() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    village: "",
    district: "",
    state: "",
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
      const response = await registerPatientRequest(form);
      const { access_token, user } = response.data;
      setSession(access_token, user);
      navigate("/patient/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h2>{t("registerPatient.title")}</h2>
      <form onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field} style={{ marginBottom: "var(--space-3)" }}>
            <label>{t(`registerPatient.${FIELD_KEY[field]}`)}</label>
            <br />
            <input
              name={field}
              type={
                field === "password"
                  ? "password"
                  : field === "email"
                    ? "email"
                    : "text"
              }
              value={form[field]}
              onChange={handleChange}
              required={["full_name", "email", "password"].includes(field)}
              style={{ width: "100%", minHeight: "var(--touch-target-min)" }}
            />
          </div>
        ))}
        {error && <p className="text-danger">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading
            ? t("registerPatient.submitting")
            : t("registerPatient.submit")}
        </button>
      </form>
    </div>
  );
}

export default RegisterPatient;
