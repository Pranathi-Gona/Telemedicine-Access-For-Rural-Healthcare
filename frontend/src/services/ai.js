import api from "./api";

export function assessSymptoms(symptoms) {
  return api.post("/ai/assess-symptoms", { symptoms });
}

export function fetchMyAssessments() {
  return api.get("/ai/my-assessments");
}
