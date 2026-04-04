import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { fetchMovieById } from '@/api/movies';
import { addToFavorites, removeFromFavorites } from '@/api/favorites';
import type { Movie } from '@/types/movie';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { TrailerModal } from '@/components/TrailerModal/TrailerModal';
import styles from './MoviePage.module.css';

export function MoviePage() {
  const { movieId } = useParams<{ movieId: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [showFavNotification, setShowFavNotification] = useState(false);
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  const id = movieId ? parseInt(movieId, 10) : NaN;
  const isFavorite =
    isAuthenticated &&
    user?.favorites?.some((fav) => String(fav) === String(id));

  useEffect(() => {
    if (!Number.isFinite(id)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchMovieById(id)
      .then(setMovie)
      .catch(() => setMovie(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFavoriteClick = async () => {
    if (!Number.isFinite(id)) return;
    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await removeFromFavorites(id);
        const newFavorites = user!.favorites.filter(fav => fav !== String(id));
        dispatch(setUser({ ...user!, favorites: newFavorites }));
      } else {
        await addToFavorites(id);
        const newFavorites = [...user!.favorites, String(id)];
        dispatch(setUser({ ...user!, favorites: newFavorites }));
        setShowFavNotification(true);
        setTimeout(() => setShowFavNotification(false), 3000);
      }
    } catch (error) {
      console.error('Ошибка при изменении избранного:', error);
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.loading}>Загрузка...</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>Фильм не найден</p>
      </div>
    );
  }

  const posterUrl = movie.posterUrl || '';
  const rating = movie.tmdbRating != null ? movie.tmdbRating : null;

  return (
    <div className={styles.page}>
      {showFavNotification && (
        <div className={styles.notification} role="status">
          Фильм добавлен в избранное
        </div>
      )}
      <div className={styles.content}>
        <div className={styles.posterWrap}>
          <img
            src={posterUrl}
            alt={movie.title}
            className={styles.poster}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><rect fill="%23252529" width="300" height="450"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23a1a1aa" font-size="16">Нет постера</text></svg>';
            }}
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.title}>{movie.title}</h1>
          {movie.originalTitle && movie.originalTitle !== movie.title && (
            <p className={styles.originalTitle}>{movie.originalTitle}</p>
          )}
          {rating != null && (
            <span className={styles.ratingBadge}>{rating.toFixed(1)}</span>
          )}
          {movie.plot && (
            <div className={styles.plot}>
              <h3>Описание</h3>
              <p>{movie.plot}</p>
            </div>
          )}
          <div className={styles.aboutSection}>
            <h3>О фильме</h3>
            <dl className={styles.aboutList}>
              {movie.director && (
                <>
                  <dt>Режиссёр</dt>
                  <dd>{movie.director}</dd>
                </>
              )}
              {movie.cast && movie.cast.length > 0 && (
                <>
                  <dt>Актеры</dt>
                  <dd>{movie.cast.join(', ')}</dd>
                </>
              )}
              {movie.relaseYear != null && (
                <>
                  <dt>Год выхода</dt>
                  <dd>{movie.relaseYear}</dd>
                </>
              )}
              {movie.countriesOfOrigin && movie.countriesOfOrigin.length > 0 && (
                <>
                  <dt>Страна</dt>
                  <dd>{movie.countriesOfOrigin.join(', ')}</dd>
                </>
              )}
              {movie.runtime != null && (
                <>
                  <dt>Длительность</dt>
                  <dd>{movie.runtime} мин</dd>
                </>
              )}
              {movie.genres && movie.genres.length > 0 && (
                <>
                  <dt>Жанры</dt>
                  <dd>{movie.genres.join(', ')}</dd>
                </>
              )}
            </dl>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => setTrailerOpen(true)}
            >
              <span className={styles.btnIcon}>▶</span>
              Смотреть
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => setTrailerOpen(true)}
            >
              Трейлер
            </button>
            <button
              type="button"
              className={isFavorite ? styles.favButtonActive : styles.favButton}
              onClick={handleFavoriteClick}
              disabled={favoriteLoading}
              aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              {favoriteLoading ? '...' : isFavorite ? '♥' : '♡'}
            </button>
          </div>
        </div>
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        youtubeId={movie.trailerYouTubeId}
        title={movie.title}
      />
    </div>
  );
}
