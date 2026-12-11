import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CalendarDays,
  CheckCircle2,
  User,
  Search,
  ClipboardList,
  FileText,
  Pill,
  Bell,
  Sparkles,
  Mic,
  MapPin,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { fetchMyAppointments } from "../services/appointments";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import QuickTile from "../components/QuickTile";
import StatusPill from "../components/StatusPill";
import EmptyState from "../components/EmptyState";
import SkeletonCard from "../components/SkeletonCard";

const STATUS_KEY = {
  pending: "statusPending",
  confirmed: "statusConfirmed",
  rejected: "statusRejected",
  reschedule_requested: "statusRescheduleRequested",
  rescheduled: "statusRescheduled",
  cancelled: "statusCancelled",
  completed: "statusCompleted",
  no_show: "statusNoShow",
};

const TILES = [
  {
    to: "/patient/ai-assistant",
    key: "linkAIAssistant",
    Icon: Sparkles,
    tone: "lavender",
  },
  { to: "/patient/doctors", key: "linkDoctors", Icon: Search, tone: "blue" },
  { to: "/patient/nearby", key: "linkNearby", Icon: MapPin, tone: "teal" },
  { to: "/voice-assistant", key: "linkVoice", Icon: Mic, tone: "mint" },
  {
    to: "/patient/appointments",
    key: "linkAppointments",
    Icon: ClipboardList,
    tone: "lavender",
  },
  { to: "/patient/records", key: "linkRecords", Icon: FileText, tone: "mint" },
  {
    to: "/patient/prescriptions",
    key: "linkPrescriptions",
    Icon: Pill,
    tone: "coral",
  },
  {
    to: "/patient/notifications",
    key: "linkNotifications",
    Icon: Bell,
    tone: "mustard",
  },
  { to: "/patient/profile", key: "linkProfile", Icon: User, tone: "blue" },
];

function PatientDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState(null);

  useEffect(() => {
    fetchMyAppointments()
      .then((res) => setAppointments(res.data))
      .catch(() => setAppointments([]));
  }, []);

  const upcomingList = (appointments || [])
    .filter((a) => ["pending", "confirmed"].includes(a.status))
    .sort((a, b) =>
      (a.appointment_date + a.appointment_time).localeCompare(
        b.appointment_date + b.appointment_time,
      ),
    );
  const upcoming = upcomingList[0] || null;
  const completedCount = (appointments || []).filter(
    (a) => a.status === "completed",
  ).length;

  return (
    <div>
      <PageHeader
        icon={Sparkles}
        title={t("patientDashboard.title", {
          name: user?.full_name || user?.email,
        })}
        subtitle={t("patientDashboard.welcomeSub")}
      />

      <div className="stat-grid">
        <StatCard
          icon={CalendarDays}
          tone="blue"
          label={t("patientDashboard.statUpcoming")}
          value={appointments ? upcomingList.length : null}
        />
        <StatCard
          icon={CheckCircle2}
          tone="mint"
          label={t("patientDashboard.statCompleted")}
          value={appointments ? completedCount : null}
        />
      </div>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("patientDashboard.upcomingHeading")}</h2>
        {appointments === null ? (
          <SkeletonCard lines={2} />
        ) : upcoming ? (
          <div
            style={{
              display: "flex",
              gap: "var(--space-3)",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong>{upcoming.doctor_name}</strong>
              <p className="text-muted" style={{ margin: "4px 0" }}>
                {upcoming.appointment_date} · {upcoming.appointment_time}
              </p>
              <StatusPill
                status={upcoming.status}
                label={t(`appointments.${STATUS_KEY[upcoming.status]}`)}
              />
            </div>
            <Link to="/patient/appointments" className="btn secondary">
              {t("patientDashboard.linkAppointments")}
            </Link>
          </div>
        ) : (
          <EmptyState
            icon={CalendarDays}
            message={t("patientDashboard.noUpcoming")}
            action={
              <Link to="/patient/doctors" className="btn">
                {t("patientDashboard.findDoctor")}
              </Link>
            }
          />
        )}
      </section>

      <section style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("patientDashboard.quickLinks")}</h2>
        <div className="grid-cards">
          {TILES.map(({ to, key, Icon, tone }) => (
            <QuickTile
              key={to}
              to={to}
              icon={Icon}
              tone={tone}
              title={t(`patientDashboard.${key}`)}
            />
          ))}
        </div>
      </section>

      <section
        className="card"
        style={{ borderLeft: "4px solid var(--danger)" }}
      >
        <h2 style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <AlertTriangle size={22} aria-hidden="true" color="#be123c" />{" "}
          {t("patientDashboard.emergencyHeading")}
        </h2>
        <Link to="/contact">{t("patientDashboard.emergencyLink")}</Link>
      </section>
    </div>
  );
}

export default PatientDashboard;
