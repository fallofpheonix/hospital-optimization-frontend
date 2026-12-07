import { clearToken, jsonBody, request, setToken } from './client';
import type { AuthResponse, User } from '../types/api';

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await request<AuthResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: jsonBody({ email, password })
  });
  setToken(response.token);
  return response;
}

export async function signup(email: string, password: string): Promise<{ message: string; userId: number }> {
  return request('/api/v1/auth/signup', {
    method: 'POST',
    body: jsonBody({ email, password, role: 'ADMIN' })
  });
}

export async function me(): Promise<User> {
  return request<User>('/api/v1/auth/me');
}

export async function logout(): Promise<void> {
  try {
    await request('/api/v1/auth/logout', { method: 'POST' });
  } finally {
    clearToken();
  }
}
