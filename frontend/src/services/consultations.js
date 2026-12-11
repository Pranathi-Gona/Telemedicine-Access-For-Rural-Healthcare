import api from "./api";

export function getJoinInfo(appointmentId) {
  return api.get(`/consultations/${appointmentId}/join`);
}
export function endConsultation(appointmentId) {
  return api.patch(`/consultations/${appointmentId}/end`);
}
export function saveConsultationNotes(appointmentId, data) {
  return api.put(`/consultations/${appointmentId}/notes`, data);
}
export function fetchConsultationNotes(appointmentId) {
  return api.get(`/consultations/${appointmentId}/notes`);
}
