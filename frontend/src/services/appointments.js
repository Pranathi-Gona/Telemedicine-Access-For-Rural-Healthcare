import api from "./api";

export function bookAppointment(data) {
  return api.post("/appointments", data);
}
export function fetchMyAppointments() {
  return api.get("/appointments/me");
}
export function fetchMyDoctorAppointments() {
  return api.get("/appointments/doctor/me");
}
export function updateAppointmentStatus(id, status) {
  return api.patch(`/appointments/${id}/status`, { status });
}

export function requestReschedule(id, newDate, newTime) {
  return api.post(`/appointments/${id}/reschedule-request`, {
    new_date: newDate,
    new_time: newTime,
  });
}
export function respondToReschedule(id, action) {
  return api.patch(`/appointments/${id}/reschedule-response`, { action });
}
export function cancelAppointment(id) {
  return api.patch(`/appointments/${id}/cancel`);
}
export function completeAppointment(id) {
  return api.patch(`/appointments/${id}/complete`);
}
export function markNoShow(id) {
  return api.patch(`/appointments/${id}/no-show`);
}
