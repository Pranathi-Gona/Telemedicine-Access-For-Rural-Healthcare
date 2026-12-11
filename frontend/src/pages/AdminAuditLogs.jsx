import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchAuditLogs } from "../services/admin";

function AdminAuditLogs() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState(null);

  useEffect(() => {
    fetchAuditLogs().then((res) => setLogs(res.data));
  }, []);

  if (!logs) return <p className="text-muted">…</p>;

  return (
    <div>
      <h1 className="fade-in-up">{t("adminAuditLogs.title")}</h1>
      {logs.length === 0 ? (
        <p className="state-message">{t("adminAuditLogs.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          {logs.map((l) => (
            <div key={l.id} className="card">
              <strong>{l.action}</strong>{" "}
              <span className="text-muted">— {l.user_email || "system"}</span>
              <p className="text-muted">
                {new Date(l.created_at).toLocaleString()}
              </p>
              {l.details && <p>{l.details}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminAuditLogs;
