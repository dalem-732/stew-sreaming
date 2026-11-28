import { useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { addToFavorites, removeFromFavorites } from '@/api/favorites';

export type FavoriteResult =
  | 'unauthenticated'
  | 'added'
  | 'removed'
  | 'failed'
  | 'skipped';

export function useFavorite(movieId: number | null | undefined) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const [isLoading, setIsLoading] = useState(false);

  const id = movieId != null && Number.isFinite(movieId) ? String(movieId) : null;
  const isFavorite =
    isAuthenticated && id !== null && (user?.favorites ?? []).some((fav) => String(fav) === id);

  const toggle = useCallback(async (): Promise<FavoriteResult> => {
    if (id === null || movieId == null) return 'skipped';
    if (!isAuthenticated || !user) return 'unauthenticated';

    const current = user.favorites ?? [];
    setIsLoading(true);
    try {
      if (isFavorite) {
        await removeFromFavorites(movieId);
        dispatch(setUser({ ...user, favorites: current.filter((fav) => String(fav) !== id) }));
        return 'removed';
      }
      await addToFavorites(movieId);
      dispatch(setUser({ ...user, favorites: [...current, id] }));
      return 'added';
    } catch {
      return 'failed';
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, id, isAuthenticated, isFavorite, movieId, user]);

  return { isFavorite, isLoading, toggle };
}
