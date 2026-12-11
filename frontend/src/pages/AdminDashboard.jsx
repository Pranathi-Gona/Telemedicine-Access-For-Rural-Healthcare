import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { fetchDashboardStats } from "../services/admin";

const LINKS = [
  { to: "/admin/patients", key: "linkPatients" },
  { to: "/admin/doctors", key: "linkDoctors" },
  { to: "/admin/appointments", key: "linkAppointments" },
  { to: "/admin/analytics", key: "linkAnalytics" },
  { to: "/admin/audit-logs", key: "linkAuditLogs" },
  { to: "/admin/notifications", key: "linkNotifications" },
];

function AdminDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats().then((res) => setStats(res.data));
  }, []);

  const cards = stats
    ? [
        { key: "totalPatients", value: stats.total_patients },
        { key: "totalDoctors", value: stats.total_doctors },
        { key: "pendingDoctors", value: stats.pending_doctors },
        { key: "totalAppointments", value: stats.total_appointments },
        { key: "pendingAppointments", value: stats.pending_appointments },
        { key: "completedAppointments", value: stats.completed_appointments },
      ]
    : [];

  return (
    <div>
      <h1 className="fade-in-up">
        {t("adminDashboard.title", { email: user?.email })}
      </h1>

      <section style={{ marginBottom: "var(--space-4)" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "var(--space-3)",
          }}
        >
          {stats === null ? (
            <p className="text-muted">…</p>
          ) : (
            cards.map((c) => (
              <div key={c.key} className="card" style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "var(--font-size-xl)",
                    fontWeight: "bold",
                  }}
                >
                  {c.value}
                </div>
                <div className="text-muted">{t(`adminDashboard.${c.key}`)}</div>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2>{t("adminDashboard.quickLinks")}</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-3)",
          }}
        >
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="card"
              style={{ textDecoration: "none", textAlign: "center" }}
            >
              {t(`adminDashboard.${link.key}`)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
