import { jsonBody, request } from './client';
import type { ApiEnvelope, Bed, BedStatus } from '../types/api';

export function listBeds(department_id?: number): Promise<ApiEnvelope<Bed[]>> {
  return request('/api/v1/beds', { params: { department_id } });
}

export function createBed(input: { department_id: number; status: BedStatus }): Promise<ApiEnvelope<Bed>> {
  return request('/api/v1/beds', { method: 'POST', body: jsonBody(input) });
}

export function updateBed(id: number, input: Partial<{ department_id: number; status: BedStatus }>): Promise<ApiEnvelope<Bed>> {
  return request(`/api/v1/beds/${id}`, { method: 'PUT', body: jsonBody(input) });
}

export function deleteBed(id: number): Promise<{ message: string }> {
  return request(`/api/v1/beds/${id}`, { method: 'DELETE' });
}
