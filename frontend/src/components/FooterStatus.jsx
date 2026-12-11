import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { checkHealth } from "../services/health";

function FooterStatus() {
  const { t } = useTranslation();
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    checkHealth()
      .then(() => setStatus("connected"))
      .catch(() => setStatus("unreachable"));
  }, []);

  const color =
    status === "connected"
      ? "#4ade80"
      : status === "unreachable"
        ? "#fb7185"
        : "#cbd5e1";
  return (
    <div
      className="text-muted"
      style={{ display: "flex", alignItems: "center", gap: 8 }}
      role="status"
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: color,
          display: "inline-block",
        }}
        aria-hidden="true"
      />
      {t("footer.statusLabel")}: {t(`footer.status_${status}`)}
    </div>
  );
}

export default FooterStatus;
