import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  fetchRegistrationsAnalytics,
  fetchAppointmentsAnalytics,
} from "../services/admin";

function AdminAnalytics() {
  const { t } = useTranslation();
  const [registrations, setRegistrations] = useState(null);
  const [appointmentsByStatus, setAppointmentsByStatus] = useState(null);

  useEffect(() => {
    fetchRegistrationsAnalytics().then((res) => setRegistrations(res.data));
    fetchAppointmentsAnalytics().then((res) =>
      setAppointmentsByStatus(res.data),
    );
  }, []);

  return (
    <div>
      <h1 className="fade-in-up">{t("adminAnalytics.title")}</h1>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("adminAnalytics.patientRegistrations")}</h2>
        {!registrations || registrations.patients.length === 0 ? (
          <p className="text-muted">{t("adminAnalytics.notEnoughData")}</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={registrations.patients}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0f766e" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="card" style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("adminAnalytics.doctorRegistrations")}</h2>
        {!registrations || registrations.doctors.length === 0 ? (
          <p className="text-muted">{t("adminAnalytics.notEnoughData")}</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={registrations.doctors}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="card">
        <h2>{t("adminAnalytics.appointmentsByStatus")}</h2>
        {!appointmentsByStatus || appointmentsByStatus.length === 0 ? (
          <p className="text-muted">{t("adminAnalytics.notEnoughData")}</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={appointmentsByStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>
    </div>
  );
}

export default AdminAnalytics;
