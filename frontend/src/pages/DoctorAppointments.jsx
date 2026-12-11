import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  fetchMyDoctorAppointments,
  updateAppointmentStatus,
  respondToReschedule,
  cancelAppointment,
  completeAppointment,
  markNoShow,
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

function DoctorAppointments() {
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    fetchMyDoctorAppointments().then((res) => setAppointments(res.data));

  useEffect(() => {
    load();
  }, []);

  const runAction = async (id, fn) => {
    setBusyId(id);

    try {
      await fn(id);
      await load();
    } finally {
      setBusyId(null);
    }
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
      <h1 className="fade-in-up">{t("doctorAppointments.title")}</h1>

      {appointments.length === 0 ? (
        <p className="state-message">{t("doctorAppointments.empty")}</p>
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
              <strong>{a.patient_name}</strong>

              <p>
                {a.appointment_date} {a.appointment_time}
              </p>

              {a.reason && <p className="text-muted">{a.reason}</p>}

              <StatusPill
                status={a.status}
                label={t(`appointments.${STATUS_KEY[a.status]}`)}
              />

              {a.status === "reschedule_requested" && a.proposed_date && (
                <p className="text-muted">
                  {t("doctorAppointments.proposedLabel")}: {a.proposed_date}{" "}
                  {a.proposed_time}
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "var(--space-2)",
                  flexWrap: "wrap",
                  marginTop: "var(--space-2)",
                }}
              >
                {a.status === "pending" && (
                  <>
                    <button
                      disabled={busyId === a.id}
                      onClick={() =>
                        runAction(a.id, (id) =>
                          updateAppointmentStatus(id, "confirmed"),
                        )
                      }
                    >
                      {t("doctorAppointments.confirmButton")}
                    </button>

                    <button
                      disabled={busyId === a.id}
                      style={{
                        backgroundColor: "var(--color-danger)",
                      }}
                      onClick={() =>
                        runAction(a.id, (id) =>
                          updateAppointmentStatus(id, "rejected"),
                        )
                      }
                    >
                      {t("doctorAppointments.rejectButton")}
                    </button>
                  </>
                )}

                {a.status === "reschedule_requested" && (
                  <>
                    <button
                      disabled={busyId === a.id}
                      onClick={() =>
                        runAction(a.id, (id) =>
                          respondToReschedule(id, "accept"),
                        )
                      }
                    >
                      {t("doctorAppointments.acceptRescheduleButton")}
                    </button>

                    <button
                      disabled={busyId === a.id}
                      onClick={() =>
                        runAction(a.id, (id) =>
                          respondToReschedule(id, "decline"),
                        )
                      }
                    >
                      {t("doctorAppointments.declineRescheduleButton")}
                    </button>
                  </>
                )}

                {["confirmed", "completed"].includes(a.status) && (
                  <>
                    <Link to={`/doctor/patients/${a.patient_id}/records`}>
                      <button>
                        {t("doctorAppointments.viewRecordsButton")}
                      </button>
                    </Link>

                    <Link to={`/doctor/prescriptions/new/${a.id}`}>
                      <button>
                        {t("doctorAppointments.writePrescriptionButton")}
                      </button>
                    </Link>
                  </>
                )}

                {a.status === "confirmed" && (
                  <>
                    <Link to={`/consultation/${a.id}`}>
                      <button>{t("doctorAppointments.joinButton")}</button>
                    </Link>

                    <Link to={`/doctor/consultations/${a.id}/notes`}>
                      <button>{t("doctorAppointments.notesButton")}</button>
                    </Link>

                    <Link to={`/chat/${a.id}`}>
                      <button>{t("doctorAppointments.chatButton")}</button>
                    </Link>

                    <button
                      disabled={busyId === a.id}
                      onClick={() => runAction(a.id, completeAppointment)}
                    >
                      {t("doctorAppointments.completeButton")}
                    </button>

                    <button
                      disabled={busyId === a.id}
                      onClick={() => runAction(a.id, markNoShow)}
                    >
                      {t("doctorAppointments.noShowButton")}
                    </button>

                    <button
                      disabled={busyId === a.id}
                      style={{
                        backgroundColor: "var(--color-danger)",
                      }}
                      onClick={() => runAction(a.id, cancelAppointment)}
                    >
                      {t("doctorAppointments.cancelButton")}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorAppointments;
