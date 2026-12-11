import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchMyPrescriptions } from "../services/prescriptions";
import SkeletonCard from "../components/SkeletonCard";

function Prescriptions() {
  const { t } = useTranslation();
  const [prescriptions, setPrescriptions] = useState(null);

  useEffect(() => {
    fetchMyPrescriptions().then((res) => setPrescriptions(res.data));
  }, []);

  if (!prescriptions) {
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
      <h1 className="fade-in-up">{t("prescriptions.title")}</h1>

      {prescriptions.length === 0 ? (
        <p className="state-message">{t("prescriptions.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          {prescriptions.map((p) => (
            <div key={p.id} className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>{p.doctor_name}</strong>{" "}
                  <span className="text-muted">
                    — {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>

                <button onClick={() => window.print()}>
                  {t("prescriptions.printButton")}
                </button>
              </div>

              {p.diagnosis && (
                <p>
                  <strong>{t("prescriptions.diagnosisLabel")}:</strong>{" "}
                  {p.diagnosis}
                </p>
              )}

              {p.items.length > 0 && (
                <div>
                  <strong>{t("prescriptions.medicinesLabel")}:</strong>

                  <ul>
                    {p.items.map((item, i) => (
                      <li key={i}>
                        {item.medicine_name} — {item.dosage}, {item.frequency},{" "}
                        {item.duration}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {p.follow_up && (
                <p>
                  <strong>{t("prescriptions.followUpLabel")}:</strong>{" "}
                  {p.follow_up}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Prescriptions;
