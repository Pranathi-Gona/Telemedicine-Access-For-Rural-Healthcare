import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../context/useAuth";
import Alert from "../components/Alert";
import HeroIllustration from "../components/HeroIllustration";

function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userData = await login(email, password);
      if (userData.role === "patient") navigate("/patient/dashboard");
      else if (userData.role === "doctor") navigate("/doctor/dashboard");
      else navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-aside">
        <HeroIllustration label={t("home2.illustrationAlt")} />
      </div>
      <div className="card">
        <h1 style={{ fontSize: "1.7rem" }}>{t("login.title")}</h1>
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-email">{t("login.email")}</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: "100%" }}
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">{t("login.password")}</label>
            <div style={{ display: "flex", gap: "var(--space-2)" }}>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="secondary"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-label={
                  showPassword
                    ? t("login.hidePassword")
                    : t("login.showPassword")
                }
              >
                {showPassword ? (
                  <EyeOff size={20} aria-hidden="true" />
                ) : (
                  <Eye size={20} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          {error && <Alert variant="error">{error}</Alert>}
          <button
            type="submit"
            className="lg"
            disabled={loading}
            style={{ width: "100%" }}
          >
            <LogIn size={18} aria-hidden="true" />{" "}
            {loading ? t("login.submitting") : t("login.submit")}
          </button>
        </form>
        <p className="text-muted" style={{ marginTop: "var(--space-3)" }}>
          {t("login.noAccount")}{" "}
          <Link to="/register/patient">{t("login.registerPatient")}</Link>{" "}
          {t("common.or")}{" "}
          <Link to="/register/doctor">{t("login.registerDoctor")}</Link>.
        </p>
      </div>
    </div>
  );
}

export default Login;
