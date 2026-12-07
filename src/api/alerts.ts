import { request } from './client';
import type { Alert, ApiEnvelope, QueryParams } from '../types/api';

export function listAlerts(params?: QueryParams): Promise<ApiEnvelope<Alert[]>> {
  return request('/api/v1/alerts', { params });
}

export function acknowledgeAlert(id: number): Promise<ApiEnvelope<Alert>> {
  return request(`/api/v1/alerts/${id}/acknowledge`, { method: 'POST' });
}
