import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  fetchMyAppointments,
  cancelAppointment,
  requestReschedule,
} from "../services/appointments";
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

function AppointmentHistory() {
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState(null);
  const [rescheduleFormId, setRescheduleFormId] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const load = () =>
    fetchMyAppointments().then((res) => setAppointments(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    await cancelAppointment(id);
    await load();
  };

  const handleSendReschedule = async (id) => {
    await requestReschedule(id, newDate, newTime);
    setRescheduleFormId(null);
    setNewDate("");
    setNewTime("");
    await load();
  };

  if (!appointments) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
        }}
      >
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div>
      <h1 className="fade-in-up">{t("appointments.title")}</h1>

      {appointments.length === 0 ? (
        <div className="state-message">
          <p>{t("appointments.empty")}</p>

          <Link to="/patient/doctors">
            <button>{t("appointments.findDoctor")}</button>
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          {appointments.map((a) => (
            <div key={a.id} className="card">
              <strong>{a.doctor_name}</strong>{" "}
              <span className="text-muted">({a.specialization})</span>
              <p>
                {a.appointment_date} {t("appointments.withLabel")}{" "}
                {a.appointment_time}
              </p>
              {a.reason && <p className="text-muted">{a.reason}</p>}
              <StatusPill
                status={a.status}
                label={t(`appointments.${STATUS_KEY[a.status]}`)}
              />
              {a.status === "reschedule_requested" && a.proposed_date && (
                <p className="text-muted">
                  {t("appointments.proposedLabel")}: {a.proposed_date}{" "}
                  {a.proposed_time}
                </p>
              )}
              {["pending", "confirmed"].includes(a.status) && (
                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-2)",
                    flexWrap: "wrap",
                    marginTop: "var(--space-2)",
                  }}
                >
                  {a.status === "confirmed" && (
                    <>
                      <Link to={`/consultation/${a.id}`}>
                        <button>{t("appointments.joinButton")}</button>
                      </Link>

                      <Link to={`/chat/${a.id}`}>
                        <button>{t("appointments.chatButton")}</button>
                      </Link>
                    </>
                  )}

                  <button
                    onClick={() => handleCancel(a.id)}
                    style={{
                      backgroundColor: "var(--color-danger)",
                    }}
                  >
                    {t("appointments.cancelButton")}
                  </button>

                  {a.status === "confirmed" && (
                    <button
                      onClick={() =>
                        setRescheduleFormId(
                          rescheduleFormId === a.id ? null : a.id,
                        )
                      }
                    >
                      {t("appointments.rescheduleButton")}
                    </button>
                  )}
                </div>
              )}
              {rescheduleFormId === a.id && (
                <div className="card" style={{ marginTop: "var(--space-2)" }}>
                  <strong>{t("appointments.rescheduleFormTitle")}</strong>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-2)",
                      flexWrap: "wrap",
                      marginTop: "var(--space-2)",
                    }}
                  >
                    <div>
                      <label>{t("appointments.newDateLabel")}</label>
                      <br />

                      <input
                        type="date"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                      />
                    </div>

                    <div>
                      <label>{t("appointments.newTimeLabel")}</label>
                      <br />

                      <input
                        type="time"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleSendReschedule(a.id)}
                    disabled={!newDate || !newTime}
                    style={{ marginTop: "var(--space-2)" }}
                  >
                    {t("appointments.submitReschedule")}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AppointmentHistory;
