import { configureStore } from '@reduxjs/toolkit';
import { AxiosError, type AxiosResponse } from 'axios';
import reducer, { checkAuth, clearUser, setLoading, setUser } from './authSlice';
import * as authApi from '@/api/auth';
import type { User } from '@/types/user';

vi.mock('@/api/auth', () => ({
  fetchProfile: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
}));

const user: User = { name: 'Ann', surname: 'Lee', email: 'ann@example.com', favorites: ['1'] };

function makeStore() {
  return configureStore({ reducer: { auth: reducer } });
}

function httpError(status: number) {
  return new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
  } as AxiosResponse);
}

describe('authSlice', () => {
  beforeEach(() => {
    vi.mocked(authApi.fetchProfile).mockReset();
  });

  it('starts idle and unauthenticated', () => {
    const state = makeStore().getState().auth;
    expect(state).toEqual({ user: null, isAuthenticated: false, isLoading: false, status: 'idle' });
  });

  it('setUser, clearUser and setLoading update state', () => {
    const store = makeStore();
    store.dispatch(setUser(user));
    expect(store.getState().auth.user).toEqual(user);
    expect(store.getState().auth.isAuthenticated).toBe(true);
    store.dispatch(setLoading(true));
    expect(store.getState().auth.isLoading).toBe(true);
    store.dispatch(clearUser());
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('checkAuth is loading while pending and ready once fulfilled', async () => {
    let resolve: (value: User) => void = () => {};
    vi.mocked(authApi.fetchProfile).mockReturnValue(
      new Promise<User>((r) => {
        resolve = r;
      })
    );
    const store = makeStore();
    const promise = store.dispatch(checkAuth());
    expect(store.getState().auth.status).toBe('loading');
    resolve(user);
    await promise;
    expect(store.getState().auth.status).toBe('ready');
    expect(store.getState().auth.user).toEqual(user);
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it('checkAuth treats 401 as a signed-out user', async () => {
    vi.mocked(authApi.fetchProfile).mockRejectedValue(httpError(401));
    const store = makeStore();
    await store.dispatch(checkAuth());
    expect(store.getState().auth.status).toBe('ready');
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('checkAuth finishes gracefully on network errors and timeouts', async () => {
    vi.mocked(authApi.fetchProfile).mockRejectedValue(new AxiosError('timeout', 'ECONNABORTED'));
    const store = makeStore();
    await store.dispatch(checkAuth());
    expect(store.getState().auth.status).toBe('ready');
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('checkAuth finishes gracefully on unexpected errors', async () => {
    vi.mocked(authApi.fetchProfile).mockRejectedValue('boom');
    const store = makeStore();
    await store.dispatch(checkAuth());
    expect(store.getState().auth.status).toBe('ready');
  });
});
