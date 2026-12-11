const GEOCODER =
  import.meta.env.VITE_GEOCODER_URL || "https://nominatim.openstreetmap.org";

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(a));
}

// Opens turn-by-turn directions in the user's maps app / Google Maps; no API key involved.
export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

// Looks up a place name, village, locality or PIN code. Results depend on what
// OpenStreetMap contains; a missing PIN code simply returns no match.
export async function geocode(query) {
  const url = `${GEOCODER}/search?format=jsonv2&limit=5&countrycodes=in&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("geocoder_unavailable");
  const data = await res.json();
  return data.map((r) => ({
    label: r.display_name,
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
  }));
}

// ~100 m precision is plenty for distance sorting and avoids sending exact GPS positions.
export function roundCoord(value) {
  return Math.round(value * 1000) / 1000;
}
