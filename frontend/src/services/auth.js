import api from "./api";

export function loginRequest(email, password) {
  return api.post("/auth/login", { email, password });
}

export function registerPatientRequest(data) {
  return api.post("/auth/register/patient", data);
}

export function registerDoctorRequest(data) {
  return api.post("/auth/register/doctor", data);
}

export function fetchCurrentUser() {
  return api.get("/auth/me");
}
