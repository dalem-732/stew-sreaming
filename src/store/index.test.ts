import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { store } from './index';
import { setUser } from './slices/authSlice';
import { apiClient } from '@/api/client';

describe('store', () => {
  it('signs the user out when any request returns 401', async () => {
    store.dispatch(setUser({ name: 'A', surname: 'B', email: 'a@b.c', favorites: [] }));
    expect(store.getState().auth.isAuthenticated).toBe(true);

    const adapter = (config: InternalAxiosRequestConfig) =>
      Promise.reject(
        new AxiosError('unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
          data: {},
          status: 401,
          statusText: '',
          headers: {},
          config,
        })
      );

    await expect(apiClient.get('/favorites', { adapter })).rejects.toBeTruthy();
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });
});
