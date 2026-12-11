import api from "./api";

export function fetchMyProfile() {
  return api.get("/patients/me");
}
export function updateMyProfile(data) {
  return api.put("/patients/me", data);
}
