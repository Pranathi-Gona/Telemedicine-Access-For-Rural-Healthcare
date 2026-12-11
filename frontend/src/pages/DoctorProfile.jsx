import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchDoctor } from "../services/doctors";
import Loading from "../components/Loading";
import { directionsUrl } from "../utils/geo";

function DoctorProfile() {
  const { t } = useTranslation();
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchDoctor(id)
      .then((res) => {
        if (!cancelled) {
          setDoctor(res.data);
          setError("");
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load doctor profile:", err);

        if (!cancelled) {
          setError(err.message || t("doctorSearch.searchError"));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, t]);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="card" style={{ maxWidth: 560 }}>
        <Link to="/patient/doctors">{t("doctorProfile.backToSearch")}</Link>

        <p role="alert" className="text-danger">
          {error}
        </p>

        <button type="button" onClick={() => window.location.reload()}>
          {t("doctorSearch.retry")}
        </button>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="card" style={{ maxWidth: 560 }}>
        <Link to="/patient/doctors">{t("doctorProfile.backToSearch")}</Link>
        <p className="state-message">{t("doctorSearch.searchError")}</p>
      </div>
    );
  }

  const availability = doctor.availability || [];
  const hasCoords = doctor.latitude != null && doctor.longitude != null;

  return (
    <div className="card fade-in-up" style={{ maxWidth: 560 }}>
      <Link to="/patient/doctors">{t("doctorProfile.backToSearch")}</Link>

      <h1 className="fade-in-up">{doctor.full_name}</h1>

      <p className="text-muted">{doctor.specialization}</p>

      {doctor.bio && <p>{doctor.bio}</p>}

      <p>
        <strong>{t("doctorProfile.qualification")}:</strong>{" "}
        {doctor.qualification || "—"}
      </p>

      <p>
        <strong>{t("doctorProfile.experience")}:</strong>{" "}
        {doctor.experience_years ?? "—"}
      </p>

      <p>
        <strong>{t("doctorProfile.languages")}:</strong>{" "}
        {doctor.languages || "—"}
      </p>

      {(doctor.clinic_name || doctor.clinic_address) && (
        <p>
          <strong>{t("doctorProfile.clinic")}:</strong>{" "}
          {[doctor.clinic_name, doctor.clinic_address]
            .filter(Boolean)
            .join(", ")}
        </p>
      )}

      {hasCoords && (
        <p>
          <a
            href={directionsUrl(doctor.latitude, doctor.longitude)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button type="button">{t("doctorSearch.directions")}</button>
          </a>
        </p>
      )}

      <p>
        <strong>{t("doctorProfile.fee")}:</strong>{" "}
        {doctor.consultation_fee != null ? `₹${doctor.consultation_fee}` : "—"}
      </p>

      <h2 className="fade-in-up">{t("doctorProfile.availabilityHeading")}</h2>

      {availability.length === 0 ? (
        <p className="text-muted">{t("doctorProfile.noAvailability")}</p>
      ) : (
        <ul>
          {availability.map((a, index) => (
            <li key={`${a.day_of_week}-${a.start_time}-${index}`}>
              Day {a.day_of_week}: {a.start_time}–{a.end_time}
            </li>
          ))}
        </ul>
      )}

      <Link to={`/patient/book/${doctor.id}`}>
        <button type="button">{t("doctorProfile.bookButton")}</button>
      </Link>
    </div>
  );
}

export default DoctorProfile;
