import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchAllDoctors,
  verifyDoctor,
  rejectDoctor,
  updateDoctorStatus,
} from "../services/admin";

function AdminDoctors() {
  const { t } = useTranslation();
  const [doctors, setDoctors] = useState(null);
  const [filter, setFilter] = useState("");

  const load = (f) =>
    fetchAllDoctors(f || undefined).then((res) => setDoctors(res.data));
  useEffect(() => {
    load(filter);
  }, [filter]);

  const handleVerify = async (id) => {
    await verifyDoctor(id);
    await load(filter);
  };
  const handleReject = async (id) => {
    await rejectDoctor(id);
    await load(filter);
  };
  const handleToggleAccount = async (d) => {
    const newStatus = d.account_status === "suspended" ? "active" : "suspended";
    await updateDoctorStatus(d.id, newStatus);
    await load(filter);
  };

  if (!doctors) return <p className="text-muted">…</p>;

  return (
    <div>
      <h1 className="fade-in-up">{t("adminDoctors.title")}</h1>
      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{
          minHeight: "var(--touch-target-min)",
          marginBottom: "var(--space-3)",
        }}
      >
        <option value="">{t("adminDoctors.filterAll")}</option>
        <option value="pending">{t("adminDoctors.filterPending")}</option>
        <option value="verified">{t("adminDoctors.filterVerified")}</option>
        <option value="rejected">{t("adminDoctors.filterRejected")}</option>
      </select>

      {doctors.length === 0 ? (
        <p className="state-message">{t("adminDoctors.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          {doctors.map((d) => (
            <div key={d.id} className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",
                }}
              >
                <div>
                  <strong>{d.full_name}</strong>{" "}
                  <span className="text-muted">{d.email}</span>
                  <div className="text-muted">{d.specialization}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div>
                    {t("adminDoctors.verificationLabel")}:{" "}
                    <strong>{d.verification_status}</strong>
                  </div>
                  <div className="text-muted">
                    {t("adminDoctors.accountLabel")}: {d.account_status}
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "var(--space-2)",
                  marginTop: "var(--space-2)",
                }}
              >
                {d.verification_status === "pending" && (
                  <>
                    <button onClick={() => handleVerify(d.id)}>
                      {t("adminDoctors.verifyButton")}
                    </button>
                    <button
                      onClick={() => handleReject(d.id)}
                      style={{ backgroundColor: "var(--color-danger)" }}
                    >
                      {t("adminDoctors.rejectButton")}
                    </button>
                  </>
                )}
                <button onClick={() => handleToggleAccount(d)}>
                  {d.account_status === "suspended"
                    ? t("adminDoctors.activateButton")
                    : t("adminDoctors.suspendButton")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDoctors;
