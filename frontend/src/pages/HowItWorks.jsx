import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ListChecks } from "lucide-react";
import PageHeader from "../components/PageHeader";

const STEPS = [1, 2, 3, 4, 5, 6, 7];
const stripNumber = (s) => s.replace(/^\d+\.\s*/, "");

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <div>
      <PageHeader
        icon={ListChecks}
        title={t("howItWorks.title")}
        subtitle={t("howItWorks.subtitle")}
      />
      <ol className="steps" style={{ marginBottom: "var(--space-4)" }}>
        {STEPS.map((n, i) => (
          <li key={n} className="card step fade-in-up">
            <span className="step-num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3 style={{ margin: 0 }}>
                {stripNumber(t(`howItWorks.step${n}Title`))}
              </h3>
              <p className="text-muted" style={{ margin: "4px 0 0" }}>
                {t(`howItWorks.step${n}Desc`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p style={{ textAlign: "center" }}>
        <Link to="/register/patient" className="btn lg">
          {t("howItWorks.ctaButton")}
        </Link>
      </p>
    </div>
  );
}

export default HowItWorks;
