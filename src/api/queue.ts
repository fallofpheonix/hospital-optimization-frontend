import { jsonBody, request } from './client';
import type { ApiEnvelope, QueryParams, Queue } from '../types/api';

export function listQueue(params?: QueryParams): Promise<ApiEnvelope<Queue[]>> {
  return request('/api/v1/queue', { params });
}

export function logQueue(input: { department_id: number; queue_length: number }): Promise<ApiEnvelope<Queue>> {
  return request('/api/v1/queue', { method: 'POST', body: jsonBody(input) });
}
