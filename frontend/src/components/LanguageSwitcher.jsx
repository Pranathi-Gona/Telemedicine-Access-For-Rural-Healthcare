import { useTranslation } from "react-i18next";
import { persistLanguage } from "../i18n/i18n";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
];

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <select
      value={i18n.language}
      onChange={(e) => persistLanguage(e.target.value)}
      aria-label="Select language"
      style={{
        minHeight: "var(--touch-target-min)",
        borderRadius: "var(--radius)",
      }}
    >
      {LANGUAGES.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.label}
        </option>
      ))}
    </select>
  );
}

export default LanguageSwitcher;
