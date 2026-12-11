import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchMyRecords,
  uploadMedicalRecord,
  downloadMedicalRecord,
} from "../services/medicalRecords";
import SkeletonCard from "../components/SkeletonCard";

function MedicalRecords() {
  const { t } = useTranslation();
  const [records, setRecords] = useState(null);
  const [file, setFile] = useState(null);
  const [recordType, setRecordType] = useState("lab");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = () => fetchMyRecords().then((res) => setRecords(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setError("");
    setUploading(true);

    try {
      await uploadMedicalRecord(file, recordType);
      setFile(null);
      await load();
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (id, fileName) => {
    const blob = await downloadMedicalRecord(id);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.click();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 className="fade-in-up">{t("medicalRecords.title")}</h1>

      <form
        onSubmit={handleUpload}
        className="card"
        style={{ marginBottom: "var(--space-4)" }}
      >
        <h2>{t("medicalRecords.uploadHeading")}</h2>

        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("medicalRecords.chooseFile")}</label>
          <br />

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <div style={{ marginBottom: "var(--space-3)" }}>
          <label>{t("medicalRecords.recordType")}</label>
          <br />

          <select
            value={recordType}
            onChange={(e) => setRecordType(e.target.value)}
            style={{
              minHeight: "var(--touch-target-min)",
            }}
          >
            <option value="lab">{t("medicalRecords.typeLab")}</option>

            <option value="scan">{t("medicalRecords.typeScan")}</option>

            <option value="prescription">
              {t("medicalRecords.typePrescription")}
            </option>

            <option value="other">{t("medicalRecords.typeOther")}</option>
          </select>
        </div>

        {error && <p className="text-danger">{error}</p>}

        <button type="submit" disabled={!file || uploading}>
          {uploading
            ? t("medicalRecords.uploading")
            : t("medicalRecords.uploadButton")}
        </button>
      </form>

      {records === null ? (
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
      ) : records.length === 0 ? (
        <p className="state-message">{t("medicalRecords.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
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
                  {t("medicalRecords.uploadedOn")}:{" "}
                  {new Date(r.uploaded_at).toLocaleDateString()}
                </p>
              </div>

              <button onClick={() => handleDownload(r.id, r.file_name)}>
                {t("medicalRecords.download")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MedicalRecords;
