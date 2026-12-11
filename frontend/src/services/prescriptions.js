import api from "./api";

export function fetchMyPrescriptions() {
  return api.get("/prescriptions/me");
}
export function fetchMyWrittenPrescriptions() {
  return api.get("/prescriptions/doctor/me");
}
export function createPrescription(appointmentId, data) {
  return api.post(`/prescriptions/appointment/${appointmentId}`, data);
}
