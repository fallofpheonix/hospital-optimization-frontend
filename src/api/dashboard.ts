import { request } from './client';
import type { ApiEnvelope, DashboardDepartment } from '../types/api';

export function getDashboard(): Promise<ApiEnvelope<DashboardDepartment[]>> {
  return request('/api/v1/dashboard');
}
