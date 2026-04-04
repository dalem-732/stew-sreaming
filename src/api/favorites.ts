import { apiClient } from './client';
import type { User } from '@/types/user';
import type { Movie } from '@/types/movie';

export function fetchFavorites(): Promise<Movie[]> {
  return apiClient.get<Movie[]>('/favorites').then((res) => res.data);
}

export function addToFavorites(movieId: number): Promise<User> {
  const body = new URLSearchParams({ id: String(movieId) });
  return apiClient.post<User>('/favorites', body).then((res) => res.data);
}

export function removeFromFavorites(movieId: number): Promise<User> {
  return apiClient.delete<User>(`/favorites/${movieId}`).then((res) => res.data);
}
