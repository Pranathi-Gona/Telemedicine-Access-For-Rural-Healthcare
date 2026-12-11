import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { searchDoctors } from "../services/doctors";
import { useSelectedLocation } from "../context/useSelectedLocation";
import LocationPicker from "../components/LocationPicker";
import MapView from "../components/MapView";
import SkeletonCard from "../components/SkeletonCard";
import { directionsUrl } from "../utils/geo";

function DoctorCard({ d, hasOrigin, t }) {
  const languages = (d.languages || "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);

  const hasCoords = d.latitude != null && d.longitude != null;

  return (
    <div className="card fade-in-up">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
          marginBottom: "var(--space-2)",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "var(--gradient-primary)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          {(d.full_name || "?").charAt(0).toUpperCase()}
        </div>

        <div>
          <h3 style={{ margin: 0 }}>{d.full_name}</h3>
          <span
            className="status-pill"
            style={{
              backgroundColor: "#dcfce7",
              color: "#166534",
            }}
          >
            ✓ {t("doctorSearch.verifiedBadge")}
          </span>
        </div>
      </div>

      <p className="text-muted">
        {d.specialization}
        {d.qualification ? ` · ${d.qualification}` : ""}
      </p>

      {(d.clinic_name || d.clinic_address) && (
        <p>
          🏥 <strong>{t("doctorSearch.clinicLabel")}:</strong>{" "}
          {[d.clinic_name, d.clinic_address].filter(Boolean).join(", ")}
        </p>
      )}

      {hasOrigin && (
        <p className="text-muted">
          {d.distance_km != null
            ? t("doctorSearch.distanceStraight", {
                km: d.distance_km,
              })
            : t("doctorSearch.noLocationListed")}
        </p>
      )}

      {languages.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "var(--space-1)",
            flexWrap: "wrap",
            marginBottom: "var(--space-2)",
          }}
        >
          {languages.map((lang) => (
            <span
              key={lang}
              className="status-pill"
              style={{
                backgroundColor: "var(--surface-soft)",
                color: "var(--primary-dark)",
              }}
            >
              {lang}
            </span>
          ))}
        </div>
      )}

      <p
        style={{
          color: d.has_availability ? "var(--success)" : "var(--text-muted)",
        }}
      >
        ●{" "}
        {d.has_availability
          ? t("doctorSearch.availabilityYes")
          : t("doctorSearch.availabilityNo")}
      </p>

      {d.experience_years != null && (
        <p>
          {d.experience_years} {t("doctorSearch.experienceLabel")}
        </p>
      )}

      {d.consultation_fee != null && (
        <p>
          {t("doctorSearch.feeLabel")}: ₹{d.consultation_fee}
        </p>
      )}

      <div
        style={{
          display: "flex",
          gap: "var(--space-2)",
          flexWrap: "wrap",
        }}
      >
        <Link to={`/patient/doctors/${d.id}`}>
          <button type="button">{t("doctorSearch.viewProfile")}</button>
        </Link>

        <Link to={`/patient/book/${d.id}`}>
          <button type="button">{t("doctorSearch.bookButton")}</button>
        </Link>

        {hasCoords && (
          <a
            href={directionsUrl(d.latitude, d.longitude)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button type="button">{t("doctorSearch.directions")}</button>
          </a>
        )}
      </div>
    </div>
  );
}

function DoctorSearch() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { location } = useSelectedLocation();

  const [specialization, setSpecialization] = useState(
    searchParams.get("specialization") || "",
  );
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [radius, setRadius] = useState("");
  const [view, setView] = useState("list");

  const [results, setResults] = useState(null);
  const [excluded, setExcluded] = useState(0);
  const [fallbackNotice, setFallbackNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const runSearch = async (e, overrideSpecialization) => {
    e?.preventDefault();

    setLoading(true);
    setError("");
    setFallbackNotice("");
    setSelectedId(null);

    try {
      const spec =
        overrideSpecialization !== undefined
          ? overrideSpecialization
          : specialization;

      const base = {
        name: name || undefined,
        language: language || undefined,
        max_fee: maxFee || undefined,
        has_availability: availableOnly || undefined,
        lat: location?.lat,
        lng: location?.lng,
        radius_km: location && radius ? radius : undefined,
      };

      let res = await searchDoctors({
        ...base,
        specialization: spec || undefined,
      });

      if (res.data.length === 0 && spec) {
        // Show other verified doctors if no doctors match the suggested specialty.
        res = await searchDoctors(base);

        setFallbackNotice(
          t("doctorSearch.fallbackNotice", {
            specialty: spec,
          }),
        );
      }

      setResults(res.data);
      setExcluded(res.meta?.excluded_without_location || 0);
    } catch (err) {
      console.error("Doctor search failed:", err);
      setError(err.message || t("doctorSearch.searchError"));
    } finally {
      setLoading(false);
    }
  };

  // Initial search and repeat search when the selected location changes.
  // Deferring the call avoids synchronous state updates inside the effect.
  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(undefined, searchParams.get("specialization") || undefined);
    }, 0);

    return () => clearTimeout(timer);
    // Search again when the chosen location changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.lat, location?.lng]);

  const mappable = (results || []).filter(
    (d) => d.latitude != null && d.longitude != null,
  );

  const selected = (results || []).find((d) => d.id === selectedId);

  return (
    <div>
      <h1 className="fade-in-up">{t("doctorSearch.title")}</h1>

      <LocationPicker autoLocate={searchParams.get("near") === "1"} />

      <form
        onSubmit={runSearch}
        className="card"
        style={{
          display: "flex",
          gap: "var(--space-3)",
          flexWrap: "wrap",
          alignItems: "flex-end",
          marginBottom: "var(--space-4)",
        }}
      >
        <div>
          <label htmlFor="ds-name">{t("doctorSearch.nameLabel")}</label>
          <br />
          <input
            id="ds-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ minHeight: "var(--touch-target-min)" }}
          />
        </div>

        <div>
          <label htmlFor="ds-spec">
            {t("doctorSearch.specializationLabel")}
          </label>
          <br />
          <input
            id="ds-spec"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            style={{ minHeight: "var(--touch-target-min)" }}
          />
        </div>

        <div>
          <label htmlFor="ds-lang">{t("doctorSearch.languageLabel")}</label>
          <br />
          <input
            id="ds-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ minHeight: "var(--touch-target-min)" }}
          />
        </div>

        <div>
          <label htmlFor="ds-fee">{t("doctorSearch.maxFeeLabel")}</label>
          <br />
          <input
            id="ds-fee"
            type="number"
            min="0"
            value={maxFee}
            onChange={(e) => setMaxFee(e.target.value)}
            style={{
              minHeight: "var(--touch-target-min)",
              width: 120,
            }}
          />
        </div>

        {location && (
          <div>
            <label htmlFor="ds-radius">{t("doctorSearch.radiusLabel")}</label>
            <br />
            <select
              id="ds-radius"
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              style={{ minHeight: "var(--touch-target-min)" }}
            >
              <option value="">{t("doctorSearch.radiusAny")}</option>

              {[5, 10, 25, 50].map((km) => (
                <option key={km} value={km}>
                  {km} km
                </option>
              ))}
            </select>
          </div>
        )}

        <label>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />{" "}
          {t("doctorSearch.availableOnly")}
        </label>

        <button type="submit" disabled={loading}>
          {t("doctorSearch.searchButton")}
        </button>
      </form>

      <div
        style={{
          display: "flex",
          gap: "var(--space-2)",
          marginBottom: "var(--space-3)",
        }}
      >
        <button
          type="button"
          onClick={() => setView("list")}
          aria-pressed={view === "list"}
        >
          {t("doctorSearch.listView")}
        </button>

        <button
          type="button"
          onClick={() => setView("map")}
          aria-pressed={view === "map"}
        >
          {t("doctorSearch.mapView")}
        </button>
      </div>

      {fallbackNotice && <p className="text-muted">{fallbackNotice}</p>}

      {excluded > 0 && (
        <p className="text-muted">
          {t("doctorSearch.excludedNote", { count: excluded })}
        </p>
      )}

      {error && (
        <p role="alert" className="text-danger">
          {error}{" "}
          <button type="button" onClick={runSearch}>
            {t("doctorSearch.retry")}
          </button>
        </p>
      )}

      {loading && !results && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "var(--space-3)",
          }}
        >
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {results && (
        <>
          <p className="text-muted">
            {t("doctorSearch.resultsCount", {
              count: results.length,
            })}
          </p>

          {results.length === 0 && (
            <p className="state-message">{t("doctorSearch.noResults")}</p>
          )}

          {view === "list" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "var(--space-3)",
              }}
            >
              {results.map((d) => (
                <DoctorCard key={d.id} d={d} hasOrigin={!!location} t={t} />
              ))}
            </div>
          )}

          {view === "map" &&
            (mappable.length === 0 ? (
              <p className="state-message">{t("doctorSearch.mapNoMarkers")}</p>
            ) : (
              <>
                <p className="text-muted">{t("doctorSearch.mapSelectHint")}</p>

                <MapView
                  ariaLabel={t("doctorSearch.mapView")}
                  center={location}
                  markers={mappable.map((d) => ({
                    id: d.id,
                    lat: d.latitude,
                    lng: d.longitude,
                    title: d.full_name,
                  }))}
                  onSelect={setSelectedId}
                />

                {selected && (
                  <div style={{ marginTop: "var(--space-3)" }}>
                    <DoctorCard d={selected} hasOrigin={!!location} t={t} />
                  </div>
                )}
              </>
            ))}
        </>
      )}
    </div>
  );
}

export default DoctorSearch;
