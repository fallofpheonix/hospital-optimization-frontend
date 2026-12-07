import { jsonBody, request } from './client';
import type { ApiEnvelope, Appointment, AppointmentStatus, QueryParams } from '../types/api';

export function listAppointments(params?: QueryParams): Promise<ApiEnvelope<Appointment[]>> {
  return request('/api/v1/appointments', { params });
}

export function createAppointment(input: {
  datetime: string;
  department_id: number;
  patient_id: number;
  doctor_id: number;
  slot: string;
  status: AppointmentStatus;
}): Promise<ApiEnvelope<Appointment>> {
  return request('/api/v1/appointments', { method: 'POST', body: jsonBody(input) });
}

export function updateAppointment(id: number, input: Partial<Pick<Appointment, 'datetime' | 'status' | 'doctor_id'>>): Promise<ApiEnvelope<Appointment>> {
  return request(`/api/v1/appointments/${id}`, { method: 'PUT', body: jsonBody(input) });
}

export function deleteAppointment(id: number): Promise<{ message: string }> {
  return request(`/api/v1/appointments/${id}`, { method: 'DELETE' });
}
