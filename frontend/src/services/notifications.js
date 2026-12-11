import api from "./api";

export function fetchMyNotifications() {
  return api.get("/notifications/me");
}
export function markNotificationRead(id) {
  return api.patch(`/notifications/${id}/read`);
}
