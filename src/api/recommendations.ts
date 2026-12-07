import { jsonBody, request } from './client';
import type { ApiEnvelope, QueryParams, Recommendation } from '../types/api';

export function listRecommendations(params?: QueryParams): Promise<ApiEnvelope<Recommendation[]>> {
  return request('/api/v1/recommendations', { params });
}

export function applyRecommendation(id: number): Promise<ApiEnvelope<Recommendation>> {
  return request(`/api/v1/recommendations/${id}/apply`, { method: 'POST' });
}

export function dismissRecommendation(id: number): Promise<ApiEnvelope<Recommendation>> {
  return request(`/api/v1/recommendations/${id}/dismiss`, { method: 'POST' });
}

export function runRecommendations(department_id?: number): Promise<{ message: string; department_id?: number }> {
  return request('/api/v1/recommendations/run', { method: 'POST', body: jsonBody({ department_id }) });
}
