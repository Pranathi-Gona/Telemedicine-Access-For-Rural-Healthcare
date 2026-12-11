import api from "./api";

export function searchDoctors(params) {
  return api.get("/doctors", { params });
}
export function fetchDoctor(id) {
  return api.get(`/doctors/${id}`);
}
export function fetchDoctorSlots(id, date) {
  return api.get(`/doctors/${id}/slots`, { params: { date } });
}

export function fetchMyDoctorProfile() {
  return api.get("/doctors/me");
}
export function updateMyDoctorProfile(data) {
  return api.put("/doctors/me", data);
}
export function fetchMyAvailability() {
  return api.get("/doctors/me/availability");
}
export function addAvailability(data) {
  return api.post("/doctors/me/availability", data);
}
export function deleteAvailability(id) {
  return api.delete(`/doctors/me/availability/${id}`);
}
