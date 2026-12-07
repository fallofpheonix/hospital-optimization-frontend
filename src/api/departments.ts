import { jsonBody, request } from './client';
import type { ApiEnvelope, Department, Prediction } from '../types/api';

export function listDepartments(): Promise<ApiEnvelope<Department[]>> {
  return request('/api/v1/departments');
}

export function createDepartment(input: Pick<Department, 'name' | 'capacity_thresholds'>): Promise<ApiEnvelope<Department>> {
  return request('/api/v1/departments', { method: 'POST', body: jsonBody(input) });
}

export function updateDepartment(id: number, input: Partial<Pick<Department, 'name' | 'capacity_thresholds'>>): Promise<ApiEnvelope<Department>> {
  return request(`/api/v1/departments/${id}`, { method: 'PUT', body: jsonBody(input) });
}

export function deleteDepartment(id: number): Promise<{ message: string }> {
  return request(`/api/v1/departments/${id}`, { method: 'DELETE' });
}

export function getDepartmentForecast(id: number, horizon = '24h'): Promise<ApiEnvelope<Prediction[]> & { horizon: string }> {
  return request(`/api/v1/departments/${id}/forecast`, { params: { horizon } });
}
