import { useTranslation } from "react-i18next";

function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="state-message">
      <h2>{t("notFound.title")}</h2>
      <p>{t("notFound.message")}</p>
    </div>
  );
}

export default NotFound;
