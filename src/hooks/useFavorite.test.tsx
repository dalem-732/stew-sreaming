import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { act, renderHook } from '@testing-library/react';
import { useFavorite } from './useFavorite';
import * as favoritesApi from '@/api/favorites';
import { makeTestStore } from '@/test/render';
import type { User } from '@/types/user';

vi.mock('@/api/favorites', () => ({
  addToFavorites: vi.fn(),
  removeFromFavorites: vi.fn(),
  fetchFavorites: vi.fn(),
}));

const user: User = { name: 'Ann', surname: 'Lee', email: 'a@b.c', favorites: ['5'] };

function setup(movieId: number | null, currentUser: User | null) {
  const store = makeTestStore(currentUser);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const hook = renderHook(() => useFavorite(movieId), { wrapper });
  return { store, ...hook };
}

describe('useFavorite', () => {
  beforeEach(() => {
    vi.mocked(favoritesApi.addToFavorites).mockReset().mockResolvedValue(user);
    vi.mocked(favoritesApi.removeFromFavorites).mockReset().mockResolvedValue(user);
  });

  it('reports whether the movie is a favorite', () => {
    expect(setup(5, user).result.current.isFavorite).toBe(true);
    expect(setup(6, user).result.current.isFavorite).toBe(false);
    expect(setup(5, null).result.current.isFavorite).toBe(false);
  });

  it('asks for authentication when signed out', async () => {
    const { result } = setup(5, null);
    let outcome = '';
    await act(async () => {
      outcome = await result.current.toggle();
    });
    expect(outcome).toBe('unauthenticated');
    expect(favoritesApi.addToFavorites).not.toHaveBeenCalled();
  });

  it('adds a favorite and updates the store', async () => {
    const { result, store } = setup(6, user);
    let outcome = '';
    await act(async () => {
      outcome = await result.current.toggle();
    });
    expect(outcome).toBe('added');
    expect(favoritesApi.addToFavorites).toHaveBeenCalledWith(6);
    expect(store.getState().auth.user?.favorites).toEqual(['5', '6']);
    expect(result.current.isFavorite).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('removes a favorite and updates the store', async () => {
    const { result, store } = setup(5, user);
    let outcome = '';
    await act(async () => {
      outcome = await result.current.toggle();
    });
    expect(outcome).toBe('removed');
    expect(favoritesApi.removeFromFavorites).toHaveBeenCalledWith(5);
    expect(store.getState().auth.user?.favorites).toEqual([]);
  });

  it('keeps state unchanged when the request fails', async () => {
    vi.mocked(favoritesApi.addToFavorites).mockRejectedValue(new Error('fail'));
    const { result, store } = setup(6, user);
    let outcome = '';
    await act(async () => {
      outcome = await result.current.toggle();
    });
    expect(outcome).toBe('failed');
    expect(store.getState().auth.user?.favorites).toEqual(['5']);
    expect(result.current.isLoading).toBe(false);
  });

  it('skips when there is no valid movie id', async () => {
    const { result } = setup(null, user);
    let outcome = '';
    await act(async () => {
      outcome = await result.current.toggle();
    });
    expect(outcome).toBe('skipped');
  });
});
