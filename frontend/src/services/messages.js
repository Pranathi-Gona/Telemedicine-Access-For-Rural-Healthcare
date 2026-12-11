import api from "./api";

export function fetchMessages(appointmentId) {
  return api.get(`/messages/appointment/${appointmentId}`);
}
export function sendMessage(appointmentId, text) {
  return api.post(`/messages/appointment/${appointmentId}`, {
    message_text: text,
  });
}
