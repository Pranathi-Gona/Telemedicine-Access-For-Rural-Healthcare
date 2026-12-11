import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const TILE_URL =
  import.meta.env.VITE_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

// Emoji pins avoid Leaflet's default marker-image bundling issue with Vite.
function pin(emoji) {
  return L.divIcon({
    html: `<div style="font-size:26px;line-height:26px">${emoji}</div>`,
    className: "",
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  });
}

// markers: [{ id, lat, lng, title, emoji? }]
// center: { lat, lng, label } | null
function MapView({
  markers = [],
  center = null,
  height = 360,
  onSelect,
  ariaLabel,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const onSelectRef = useRef(onSelect);

  // Keep the latest callback without accessing refs during render.
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const signature = JSON.stringify([
    center,
    markers.map((marker) => [
      marker.id,
      marker.lat,
      marker.lng,
      marker.title,
      marker.emoji,
    ]),
  ]);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const map = L.map(containerRef.current);

    mapRef.current = map;

    L.tileLayer(TILE_URL, {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const points = [];

    if (
      center &&
      Number.isFinite(Number(center.lat)) &&
      Number.isFinite(Number(center.lng))
    ) {
      L.marker([Number(center.lat), Number(center.lng)], {
        icon: pin("📍"),
        title: center.label || "Selected location",
      }).addTo(map);

      points.push([Number(center.lat), Number(center.lng)]);
    }

    markers.forEach((markerData) => {
      const lat = Number(markerData.lat);
      const lng = Number(markerData.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      const marker = L.marker([lat, lng], {
        icon: pin(markerData.emoji || "🩺"),
        title: markerData.title || "Location",
      }).addTo(map);

      marker.on("click", () => {
        onSelectRef.current?.(markerData.id);
      });

      points.push([lat, lng]);
    });

    if (points.length > 1) {
      map.fitBounds(points, { padding: [30, 30] });
    } else if (points.length === 1) {
      map.setView(points[0], 14);
    } else {
      map.setView([30.3753, 76.7821], 7);
    }

    return () => {
      map.remove();

      if (mapRef.current === map) {
        mapRef.current = null;
      }
    };
    // Rebuild the Leaflet map only when its displayed points change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel || "Interactive map"}
      style={{
        height,
        width: "100%",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
      }}
    />
  );
}

export default MapView;
