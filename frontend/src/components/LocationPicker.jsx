import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelectedLocation } from "../context/useSelectedLocation";
import { geocode, roundCoord } from "../utils/geo";
import MicButton from "./MicButton";

function LocationPicker({ autoLocate = false }) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || "en").slice(0, 2);

  const { location, setLocation, clearLocation } = useSelectedLocation();

  // idle | requesting | denied | unavailable | timeout | unsupported
  const [gpsStatus, setGpsStatus] = useState("idle");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [serviceError, setServiceError] = useState(false);

  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setGpsStatus("unsupported");
      return;
    }

    setGpsStatus("requesting");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus("idle");

        setLocation({
          lat: roundCoord(pos.coords.latitude),
          lng: roundCoord(pos.coords.longitude),
          label: t("location.gpsLabel"),
          source: "gps",
        });
      },
      (err) => {
        setGpsStatus(
          err.code === 1
            ? "denied"
            : err.code === 3
              ? "timeout"
              : "unavailable",
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  };

  // Automatically request location when enabled.
  // Deferring the call avoids triggering state updates synchronously
  // inside the effect.
  useEffect(() => {
    if (!autoLocate || location) return undefined;

    const timer = setTimeout(() => {
      locateMe();
    }, 0);

    return () => clearTimeout(timer);
    // locateMe uses the current translation function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLocate, location]);

  const runSearch = async (e) => {
    e?.preventDefault();

    if (!query.trim()) return;

    setSearching(true);
    setServiceError(false);
    setResults(null);

    try {
      const data = await geocode(query.trim());
      setResults(data);
    } catch (err) {
      console.error("Location search failed:", err);
      setServiceError(true);
    } finally {
      setSearching(false);
    }
  };

  const pick = (r) => {
    setLocation({
      lat: roundCoord(r.lat),
      lng: roundCoord(r.lng),
      label: r.label,
      source: "manual",
    });

    setResults(null);
    setQuery("");
  };

  const gpsMessage = {
    denied: "denied",
    unavailable: "unavailable",
    timeout: "timeout",
    unsupported: "unsupported",
  }[gpsStatus];

  return (
    <div className="card" style={{ marginBottom: "var(--space-4)" }}>
      <h2>📍 {t("location.heading")}</h2>

      <p className="text-muted">{t("location.privacy")}</p>

      {location && (
        <p>
          <strong>{t("location.selected")}:</strong> {location.label}{" "}
          <button type="button" onClick={clearLocation}>
            {t("location.clear")}
          </button>
        </p>
      )}

      <button
        type="button"
        onClick={locateMe}
        disabled={gpsStatus === "requesting"}
      >
        {gpsStatus === "requesting"
          ? t("location.locating")
          : t("location.useMyLocation")}
      </button>

      {gpsMessage && (
        <p role="alert" className="text-danger">
          {t(`location.${gpsMessage}`)}{" "}
          {gpsStatus !== "denied" && gpsStatus !== "unsupported" && (
            <button type="button" onClick={locateMe}>
              {t("location.retry")}
            </button>
          )}
        </p>
      )}

      <form onSubmit={runSearch} style={{ marginTop: "var(--space-3)" }}>
        <label htmlFor="location-query">{t("location.searchLabel")}</label>

        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            flexWrap: "wrap",
            marginTop: "var(--space-1)",
          }}
        >
          <input
            id="location-query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("location.searchPlaceholder")}
            style={{
              flex: 1,
              minWidth: 200,
              minHeight: "var(--touch-target-min)",
            }}
          />

          <button type="submit" disabled={searching || !query.trim()}>
            {searching ? t("location.searching") : t("location.searchButton")}
          </button>
        </div>

        <MicButton lang={lang} onResult={(text) => setQuery(text)} />
      </form>

      {serviceError && (
        <p role="alert" className="text-danger">
          {t("location.serviceError")}{" "}
          <button type="button" onClick={runSearch}>
            {t("location.retry")}
          </button>
        </p>
      )}

      {results && results.length === 0 && (
        <p className="text-muted">{t("location.noResults")}</p>
      )}

      {results && results.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {results.map((r, i) => (
            <li
              key={`${r.lat}-${r.lng}-${i}`}
              style={{ marginBottom: "var(--space-2)" }}
            >
              <button
                type="button"
                onClick={() => pick(r)}
                style={{ textAlign: "left" }}
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationPicker;
