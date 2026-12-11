import api from "./api";

export function checkHealth() {
  return api.get("/health");
}
