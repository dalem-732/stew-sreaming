import { apiClient } from './client';
import type { Movie } from '@/types/movie';

export function fetchTop10(): Promise<Movie[]> {
  return apiClient.get<Movie[]>('/movie/top10').then((res) => res.data);
}

export function fetchRandomMovie(): Promise<Movie> {
  return apiClient.get<Movie>('/movie/random').then((res) => res.data);
}

export function fetchMovieById(movieId: number): Promise<Movie> {
  return apiClient.get<Movie>(`/movie/${movieId}`).then((res) => res.data);
}

export function fetchGenres(): Promise<string[]> {
  return apiClient.get<string[]>('/movie/genres').then((res) => res.data);
}

export interface MoviesFilterParams {
  genre?: string;
  title?: string;
  page?: number;
  count?: number;
}

export function fetchMovies(
  params: MoviesFilterParams,
  signal?: AbortSignal
): Promise<Movie[]> {
  return apiClient
    .get<Movie[]>('/movie', { params, signal })
    .then((res) => res.data);
}
