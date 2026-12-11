import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CalendarDays,
  CalendarClock,
  Hourglass,
  ClipboardCheck,
  User,
  Clock,
  ClipboardList,
  Bell,
  Mic,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import { fetchMyDoctorAppointments } from "../services/appointments";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import QuickTile from "../components/QuickTile";
import Alert from "../components/Alert";

const TILES = [
  {
    to: "/doctor/appointments",
    key: "linkAppointments",
    Icon: ClipboardList,
    tone: "lavender",
  },
  {
    to: "/doctor/availability",
    key: "linkAvailability",
    Icon: Clock,
    tone: "blue",
  },
  { to: "/doctor/profile", key: "linkProfile", Icon: User, tone: "teal" },
  {
    to: "/doctor/notifications",
    key: "linkNotifications",
    Icon: Bell,
    tone: "mustard",
  },
  { to: "/voice-assistant", key: "linkVoice", Icon: Mic, tone: "mint" },
];

const todayISO = () => new Date().toISOString().slice(0, 10);

function DoctorDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    fetchMyDoctorAppointments()
      .then((res) => {
        const appts = res.data;
        const today = todayISO();
        setCounts({
          today: appts.filter((a) => a.appointment_date === today).length,
          upcoming: appts.filter(
            (a) =>
              a.appointment_date > today &&
              ["pending", "confirmed"].includes(a.status),
          ).length,
          pending: appts.filter((a) => a.status === "pending").length,
          completed: appts.filter((a) => a.status === "completed").length,
        });
      })
      .catch(() =>
        setCounts({ today: 0, upcoming: 0, pending: 0, completed: 0 }),
      );
  }, []);

  return (
    <div>
      <PageHeader
        icon={Stethoscope}
        title={t("doctorDashboard.title", {
          name: user?.full_name || user?.email,
        })}
      />
      {user?.status === "pending" && (
        <Alert variant="warning">{t("doctorDashboard.pendingNotice")}</Alert>
      )}

      <div className="stat-grid">
        <StatCard
          icon={CalendarDays}
          tone="blue"
          label={t("doctorDashboard.count_today")}
          value={counts?.today}
        />
        <StatCard
          icon={CalendarClock}
          tone="lavender"
          label={t("doctorDashboard.count_upcoming")}
          value={counts?.upcoming}
        />
        <StatCard
          icon={Hourglass}
          tone="mustard"
          label={t("doctorDashboard.count_pending")}
          value={counts?.pending}
        />
        <StatCard
          icon={ClipboardCheck}
          tone="mint"
          label={t("doctorDashboard.count_completed")}
          value={counts?.completed}
        />
      </div>

      <h2>{t("doctorDashboard.quickLinks")}</h2>
      <div className="grid-cards">
        {TILES.map(({ to, key, Icon, tone }) => (
          <QuickTile
            key={to}
            to={to}
            icon={Icon}
            tone={tone}
            title={t(`doctorDashboard.${key}`)}
          />
        ))}
      </div>
    </div>
  );
}

export default DoctorDashboard;
