import { jsonBody, request } from './client';
import type { ApiEnvelope, Appointment, Patient } from '../types/api';

export function listPatients(): Promise<ApiEnvelope<Patient[]>> {
  return request('/api/v1/patients');
}

export function createPatient(input: Pick<Patient, 'name' | 'contact_info'>): Promise<ApiEnvelope<Patient>> {
  return request('/api/v1/patients', { method: 'POST', body: jsonBody(input) });
}

export function updatePatient(id: number, input: Pick<Patient, 'name' | 'contact_info'>): Promise<ApiEnvelope<Patient>> {
  return request(`/api/v1/patients/${id}`, { method: 'PUT', body: jsonBody(input) });
}

export function deletePatient(id: number): Promise<{ message: string }> {
  return request(`/api/v1/patients/${id}`, { method: 'DELETE' });
}

export function listPatientAppointments(id: number): Promise<ApiEnvelope<Appointment[]>> {
  return request(`/api/v1/patients/${id}/appointments`);
}
