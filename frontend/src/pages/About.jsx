import { useTranslation } from "react-i18next";

function About() {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t("about.title")}</h1>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("about.missionHeading")}</h2>
        <p>{t("about.missionBody")}</p>
      </section>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("about.challengeHeading")}</h2>
        <p>{t("about.challengeBody")}</p>
      </section>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("about.approachHeading")}</h2>
        <p>{t("about.approachBody")}</p>
      </section>

      <section className="card" style={{ borderColor: "var(--color-warning)" }}>
        <h2>{t("about.disclaimerHeading")}</h2>
        <p className="text-muted">{t("about.disclaimerBody")}</p>
      </section>
    </div>
  );
}

export default About;
