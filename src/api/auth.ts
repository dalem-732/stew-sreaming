import { apiClient } from './client';
import type { User } from '@/types/user';
import type { AuthInfo, RegisterData } from '@/types/user';

export function login(credentials: AuthInfo): Promise<{ result: boolean }> {
  const body = new URLSearchParams({
    email: credentials.email,
    password: credentials.password,
  });
  return apiClient
    .post<{ result: boolean }>('/auth/login', body)
    .then((res) => res.data);
}

export function logout(): Promise<{ result: boolean }> {
  return apiClient.get<{ result: boolean }>('/auth/logout').then((res) => res.data);
}

export function register(data: RegisterData): Promise<{ result: boolean }> {
  const body = new URLSearchParams({
    email: data.email,
    password: data.password,
    name: data.name,
    surname: data.surname,
  });
  return apiClient
    .post<{ result: boolean }>('/user', body)
    .then((res) => res.data);
}

export function fetchProfile(): Promise<User> {
  return apiClient.get<User>('/profile').then((res) => res.data);
}
