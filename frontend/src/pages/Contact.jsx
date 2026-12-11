import { useTranslation } from "react-i18next";
import { Mail, Phone, Clock, AlertTriangle, LifeBuoy } from "lucide-react";
import PageHeader from "../components/PageHeader";

// TODO before deployment: replace these with your real support details.
const SUPPORT_EMAIL = "support@telemedicine-nabha.example";
const SUPPORT_PHONE = "+91 00000 00000";

function Contact() {
  const { t } = useTranslation();
  return (
    <div>
      <PageHeader
        icon={LifeBuoy}
        tone="blue"
        title={t("contact.title")}
        subtitle={t("contact.subtitle")}
      />
      <div className="grid-cards" style={{ marginBottom: "var(--space-4)" }}>
        <div className="card">
          <span className="icon-tile tone-teal" aria-hidden="true">
            <Mail size={24} />
          </span>
          <h3 style={{ marginTop: "var(--space-3)" }}>
            {t("contact.emailLabel")}
          </h3>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </div>
        <div className="card">
          <span className="icon-tile tone-blue" aria-hidden="true">
            <Phone size={24} />
          </span>
          <h3 style={{ marginTop: "var(--space-3)" }}>
            {t("contact.phoneLabel")}
          </h3>
          <a href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`}>
            {SUPPORT_PHONE}
          </a>
        </div>
        <div className="card">
          <span className="icon-tile tone-mustard" aria-hidden="true">
            <Clock size={24} />
          </span>
          <h3 style={{ marginTop: "var(--space-3)" }}>
            {t("contact.hoursLabel")}
          </h3>
          <p className="text-muted">{t("contact.hoursValue")}</p>
        </div>
      </div>
      <div className="card" style={{ borderLeft: "4px solid var(--danger)" }}>
        <h2 style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <AlertTriangle size={22} aria-hidden="true" color="#be123c" />{" "}
          {t("contact.emergencyHeading")}
        </h2>
        <p>{t("contact.emergencyBody")}</p>
      </div>
    </div>
  );
}

export default Contact;
