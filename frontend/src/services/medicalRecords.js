import api from './api';

export function uploadMedicalRecord(file, recordType) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('record_type', recordType);
  return api.post('/medical-records', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function fetchMyRecords() { return api.get('/medical-records'); }

export function downloadMedicalRecord(id) {
  return api.get(`/medical-records/${id}/download`, { responseType: 'blob' });
}

export function fetchPatientRecordsForDoctor(patientId) {
  return api.get(`/medical-records/patient/${patientId}`);
}

export function downloadPatientRecordForDoctor(patientId, recordId) {
  return api.get(`/medical-records/patient/${patientId}/${recordId}/download`, { responseType: 'blob' });
}