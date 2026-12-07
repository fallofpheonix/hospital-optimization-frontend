import { jsonBody, request } from './client';
import type { ApiEnvelope, PatientArrival, QueryParams } from '../types/api';

export function listArrivals(params?: QueryParams): Promise<ApiEnvelope<PatientArrival[]>> {
  return request('/api/v1/arrivals', { params });
}

export function logArrival(input: { department_id: number; category: string; timestamp?: string }): Promise<{ message: string }> {
  return request('/api/v1/arrivals', { method: 'POST', body: jsonBody(input) });
}
