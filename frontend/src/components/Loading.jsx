import { useTranslation } from "react-i18next";

function Loading() {
  const { t } = useTranslation();
  return <p className="text-muted">{t("common.loading")}</p>;
}

export default Loading;
