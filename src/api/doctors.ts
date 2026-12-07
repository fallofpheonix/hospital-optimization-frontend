import { jsonBody, request } from './client';
import type { ApiEnvelope, Appointment, Doctor, DoctorAvailability, QueryParams } from '../types/api';

export function listDoctors(): Promise<ApiEnvelope<Doctor[]>> {
  return request('/api/v1/doctors');
}

export function listDoctorAvailability(params?: QueryParams): Promise<ApiEnvelope<DoctorAvailability[]>> {
  return request('/api/v1/doctors/availability', { params });
}

export function createDoctor(input: Pick<Doctor, 'name' | 'specialty' | 'department_id'>): Promise<ApiEnvelope<Doctor>> {
  return request('/api/v1/doctors', { method: 'POST', body: jsonBody(input) });
}

export function deleteDoctor(id: number): Promise<{ message: string }> {
  return request(`/api/v1/doctors/${id}`, { method: 'DELETE' });
}

export function listDoctorAppointments(id: number): Promise<ApiEnvelope<Appointment[]>> {
  return request(`/api/v1/doctors/${id}/appointments`);
}

export function logDoctorAvailability(
  id: number,
  input: Pick<DoctorAvailability, 'department_id' | 'start_time' | 'end_time' | 'availability'>
): Promise<ApiEnvelope<DoctorAvailability>> {
  return request(`/api/v1/doctors/${id}/availability`, { method: 'PUT', body: jsonBody(input) });
}
