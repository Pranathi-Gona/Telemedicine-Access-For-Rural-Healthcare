import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  fetchPatientRecordsForDoctor,
  downloadPatientRecordForDoctor,
} from "../services/medicalRecords";

function DoctorPatientRecords() {
  const { t } = useTranslation();
  const { patientId } = useParams();
  const [records, setRecords] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPatientRecordsForDoctor(patientId)
      .then((res) => setRecords(res.data))
      .catch((err) => setError(err.message || "Access denied."));
  }, [patientId]);

  const handleDownload = async (id, fileName) => {
    const blob = await downloadPatientRecordForDoctor(patientId, id);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 className="fade-in-up">{t("doctorPatientRecords.title")}</h1>
      <Link to="/doctor/appointments">
        {t("doctorPatientRecords.backToAppointments")}
      </Link>

      {error && (
        <p className="text-danger" style={{ marginTop: "var(--space-3)" }}>
          {error}
        </p>
      )}

      {records === null ? (
        !error && <p className="text-muted">…</p>
      ) : records.length === 0 ? (
        <p className="state-message">{t("doctorPatientRecords.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
            marginTop: "var(--space-3)",
          }}
        >
          {records.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{r.file_name}</strong>
                <p className="text-muted">
                  {t("doctorPatientRecords.uploadedOn")}:{" "}
                  {new Date(r.uploaded_at).toLocaleDateString()}
                </p>
              </div>
              <button onClick={() => handleDownload(r.id, r.file_name)}>
                {t("doctorPatientRecords.download")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorPatientRecords;
