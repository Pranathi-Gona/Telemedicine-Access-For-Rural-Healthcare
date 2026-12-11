import api from "./api";

export function fetchDashboardStats() {
  return api.get("/admin/dashboard");
}
export function fetchRegistrationsAnalytics() {
  return api.get("/admin/analytics/registrations");
}
export function fetchAppointmentsAnalytics() {
  return api.get("/admin/analytics/appointments");
}

export function fetchAllPatients() {
  return api.get("/admin/patients");
}
export function updatePatientStatus(id, status) {
  return api.patch(`/admin/patients/${id}/status`, { status });
}

export function fetchAllDoctors(verificationStatus) {
  return api.get("/admin/doctors", {
    params: verificationStatus
      ? { verification_status: verificationStatus }
      : {},
  });
}
export function verifyDoctor(id) {
  return api.patch(`/admin/doctors/${id}/verify`);
}
export function rejectDoctor(id) {
  return api.patch(`/admin/doctors/${id}/reject`);
}
export function updateDoctorStatus(id, status) {
  return api.patch(`/admin/doctors/${id}/status`, { status });
}

export function fetchAllAppointments(status) {
  return api.get("/admin/appointments", { params: status ? { status } : {} });
}

export function fetchAuditLogs() {
  return api.get("/admin/audit-logs");
}
