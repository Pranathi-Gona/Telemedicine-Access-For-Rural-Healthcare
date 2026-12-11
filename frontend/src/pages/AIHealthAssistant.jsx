import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { assessSymptoms, fetchMyAssessments } from "../services/ai";
import MicButton from "../components/MicButton";
import SpeakControls from "../components/SpeakControls";

const COMMON_SYMPTOMS = [
  "fever",
  "cough",
  "headache",
  "sore throat",
  "fatigue",
  "nausea",
  "vomiting",
  "diarrhea",
  "rash",
  "body ache",
  "chills",
  "dizziness",
  "shortness of breath",
  "chest pain",
];

const RISK_STYLE = {
  emergency: { color: "var(--color-danger)", key: "riskEmergency" },
  low: { color: "var(--color-success)", key: "riskLow" },
  uncertain: { color: "var(--color-warning)", key: "riskUncertain" },
  unknown: { color: "var(--color-text-muted)", key: "riskUnknown" },
};

function RiskBadge({ risk, t }) {
  const style = RISK_STYLE[risk] || RISK_STYLE.unknown;

  return (
    <span style={{ color: style.color, fontWeight: "bold" }}>
      {t(`aiAssistant.${style.key}`)}
    </span>
  );
}

function AIHealthAssistant() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || "en").slice(0, 2);

  const [selected, setSelected] = useState([]);
  const [otherText, setOtherText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(null);

  const loadHistory = () =>
    fetchMyAssessments().then((res) => setHistory(res.data));

  useEffect(() => {
    loadHistory();
  }, []);

  const toggle = (symptom) => {
    setSelected((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const otherList = otherText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await assessSymptoms([...selected, ...otherList]);
      setResult(res.data);
      await loadHistory();
    } catch (err) {
      console.error("AI assessment failed:", err);
      console.error("API response:", err.response?.data);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not complete assessment.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="fade-in-up">{t("aiAssistant.title")}</h1>
      <p className="text-muted">{t("aiAssistant.disclaimer")}</p>

      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ marginBottom: "var(--space-4)" }}
      >
        <h2>{t("aiAssistant.symptomsHeading")}</h2>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            marginBottom: "var(--space-3)",
          }}
        >
          {COMMON_SYMPTOMS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              style={{
                backgroundColor: selected.includes(s)
                  ? "var(--color-primary-dark)"
                  : "var(--color-primary)",
              }}
            >
              {t(`aiAssistant.symptom_${s.replace(/ /g, "_")}`)}
            </button>
          ))}
        </div>

        <label>{t("aiAssistant.otherLabel")}</label>
        <br />

        <MicButton
          lang={lang}
          onResult={(text) => {
            const recognizedText = text.trim();

            if (!recognizedText) return;

            setOtherText((prev) => {
              const existing = prev
                .split(",")
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean);

              const newSymptoms = recognizedText
                .split(",")
                .map((item) => item.trim())
                .filter(
                  (item) => item && !existing.includes(item.toLowerCase()),
                );

              return [
                ...prev
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
                ...newSymptoms,
              ]
                .filter(
                  (item, index, items) =>
                    items.findIndex(
                      (value) => value.toLowerCase() === item.toLowerCase(),
                    ) === index,
                )
                .join(", ");
            });
          }}
        />

        <input
          value={otherText}
          onChange={(e) => setOtherText(e.target.value)}
          style={{
            width: "100%",
            minHeight: "var(--touch-target-min)",
            marginBottom: "var(--space-3)",
          }}
        />

        {error && <p className="text-danger">{error}</p>}

        <button
          type="submit"
          disabled={loading || (selected.length === 0 && !otherText.trim())}
        >
          {loading
            ? `✨ ${t("aiAssistant.assessing")}`
            : t("aiAssistant.assessButton")}
        </button>

        {loading && (
          <div style={{ marginTop: "var(--space-3)" }}>
            <div
              className="skeleton"
              style={{
                height: 16,
                width: "70%",
                marginBottom: "var(--space-2)",
              }}
            />
            <div
              className="skeleton"
              style={{
                height: 16,
                width: "50%",
              }}
            />
          </div>
        )}
      </form>

      {result && (
        <div
          className="card fade-in-up"
          style={{
            marginBottom: "var(--space-4)",
            borderTop: `4px solid ${
              result.risk_indication === "emergency"
                ? "var(--color-danger)"
                : "var(--color-primary)"
            }`,
          }}
        >
          <div
            style={{
              fontSize: 24,
              marginBottom: "var(--space-1)",
            }}
          >
            ✨
          </div>

          <h2>{t("aiAssistant.resultHeading")}</h2>

          <p>
            <RiskBadge risk={result.risk_indication} t={t} />
          </p>

          {result.risk_indication === "emergency" ? (
            <p className="text-danger">
              <strong>{result.recommended_action}</strong>
            </p>
          ) : (
            <>
              {result.predicted_category && (
                <p>
                  <strong>{t("aiAssistant.categoryLabel")}:</strong>{" "}
                  {result.predicted_category}
                </p>
              )}

              {result.suggested_specialty && (
                <p>
                  <strong>{t("aiAssistant.specialtyLabel")}:</strong>{" "}
                  {result.suggested_specialty}
                </p>
              )}

              {result.confidence != null && (
                <p className="text-muted">
                  <strong>{t("aiAssistant.confidenceLabel")}:</strong>{" "}
                  {(result.confidence * 100).toFixed(0)}%
                </p>
              )}

              <p>{result.recommended_action}</p>

              {result.suggested_specialty && (
                <Link
                  to={`/patient/doctors?specialization=${encodeURIComponent(
                    result.suggested_specialty,
                  )}`}
                >
                  <button>{t("aiAssistant.findDoctorButton")}</button>
                </Link>
              )}
            </>
          )}

          <p className="text-muted" style={{ marginTop: "var(--space-3)" }}>
            {t("aiAssistant.disclaimer")}
          </p>

          <SpeakControls
            lang={lang}
            text={
              result.risk_indication === "emergency"
                ? result.recommended_action
                : [
                    result.predicted_category &&
                      `${t("aiAssistant.categoryLabel")}: ${
                        result.predicted_category
                      }`,
                    result.suggested_specialty &&
                      `${t("aiAssistant.specialtyLabel")}: ${
                        result.suggested_specialty
                      }`,
                    result.recommended_action,
                    t("aiAssistant.disclaimer"),
                  ]
                    .filter(Boolean)
                    .join(". ")
            }
          />
        </div>
      )}

      <section>
        <h2>{t("aiAssistant.historyHeading")}</h2>

        {history === null ? (
          <p className="text-muted">…</p>
        ) : history.length === 0 ? (
          <p className="state-message">{t("aiAssistant.historyEmpty")}</p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
            }}
          >
            {history.map((h) => (
              <div key={h.id} className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="text-muted">
                    {new Date(h.created_at).toLocaleString()}
                  </span>

                  <RiskBadge risk={h.risk_indication} t={t} />
                </div>

                <p className="text-muted">{h.symptoms_input}</p>

                {h.predicted_category && (
                  <p>
                    {h.predicted_category}{" "}
                    {h.suggested_specialty ? ` ${h.suggested_specialty}` : ""}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AIHealthAssistant;
