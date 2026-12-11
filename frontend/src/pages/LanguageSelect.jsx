import { useNavigate } from "react-router-dom";
import { persistLanguage } from "../i18n/i18n";

// Deliberately NOT translated via t() — this is the screen shown before any
// language has been chosen, so each option is shown in its own language.
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
];

function LanguageSelect() {
  const navigate = useNavigate();

  const choose = (code) => {
    persistLanguage(code);
    navigate("/", { replace: true });
  };

  return (
    <div style={{ textAlign: "center", paddingTop: "var(--space-6)" }}>
      <h1>
        Telemedicine Access
        <br />
        for Rural Healthcare in Nabha
      </h1>
      <h2 className="text-muted">Select Your Language</h2>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
          maxWidth: 300,
          margin: "0 auto",
        }}
      >
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => choose(lang.code)}
            style={{ fontSize: "var(--font-size-lg)" }}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default LanguageSelect;
