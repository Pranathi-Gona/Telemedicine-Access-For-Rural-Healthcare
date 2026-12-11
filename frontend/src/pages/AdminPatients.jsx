import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchAllPatients, updatePatientStatus } from "../services/admin";

function AdminPatients() {
  const { t } = useTranslation();
  const [patients, setPatients] = useState(null);
  const [search, setSearch] = useState("");

  const load = () => fetchAllPatients().then((res) => setPatients(res.data));
  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (p) => {
    const newStatus = p.status === "suspended" ? "active" : "suspended";
    await updatePatientStatus(p.id, newStatus);
    await load();
  };

  if (!patients) return <p className="text-muted">…</p>;

  const filtered = patients.filter(
    (p) =>
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <h1 className="fade-in-up">{t("adminPatients.title")}</h1>
      <input
        placeholder={t("adminPatients.searchPlaceholder")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          minHeight: "var(--touch-target-min)",
          marginBottom: "var(--space-3)",
        }}
      />
      {filtered.length === 0 ? (
        <p className="state-message">{t("adminPatients.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          {filtered.map((p) => (
            <div
              key={p.id}
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "var(--space-2)",
              }}
            >
              <div>
                <strong>{p.full_name}</strong>{" "}
                <span className="text-muted">{p.email}</span>
                <div className="text-muted">
                  {p.village}
                  {p.village && p.district ? ", " : ""}
                  {p.district}
                </div>
              </div>
              <div>
                <span
                  style={{
                    marginRight: "var(--space-3)",
                    color:
                      p.status === "suspended"
                        ? "var(--color-danger)"
                        : "var(--color-success)",
                  }}
                >
                  {p.status}
                </span>
                <button onClick={() => handleToggle(p)}>
                  {p.status === "suspended"
                    ? t("adminPatients.activateButton")
                    : t("adminPatients.suspendButton")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPatients;
