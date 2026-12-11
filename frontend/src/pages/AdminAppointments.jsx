import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchAllAppointments } from "../services/admin";
import StatusPill from "../components/StatusPill";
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

function AdminAppointments() {
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchAllAppointments(filter || undefined).then((res) =>
      setAppointments(res.data),
    );
  }, [filter]);

  return (
    <div>
      <h1 className="fade-in-up">{t("adminAppointments.title")}</h1>

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{
          minHeight: "var(--touch-target-min)",
          marginBottom: "var(--space-3)",
        }}
      >
        <option value="">{t("adminAppointments.filterAll")}</option>

        {Object.keys(STATUS_KEY).map((s) => (
          <option key={s} value={s}>
            {t(`appointments.${STATUS_KEY[s]}`)}
          </option>
        ))}
      </select>

      {appointments === null ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : appointments.length === 0 ? (
        <p className="state-message">{t("adminAppointments.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          {appointments.map((a) => (
            <div key={a.id} className="card">
              <strong>{a.patient_name}</strong> {t("appointments.withLabel")}{" "}
              <strong>{a.doctor_name}</strong>
              <p>
                {a.appointment_date} {a.appointment_time}
              </p>
              <StatusPill
                status={a.status}
                label={t(`appointments.${STATUS_KEY[a.status]}`)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminAppointments;
