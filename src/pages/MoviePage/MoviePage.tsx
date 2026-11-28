import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { fetchMovieById } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { useFavorite } from '@/hooks/useFavorite';
import { isValidYouTubeId } from '@/utils/youtube';
import { Poster } from '@/components/Poster/Poster';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { TrailerModal } from '@/components/TrailerModal/TrailerModal';
import styles from './MoviePage.module.css';

function MovieDetails({ id }: { id: number }) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [showFavNotification, setShowFavNotification] = useState(false);

  const { isFavorite, isLoading: favoriteLoading, toggle } = useFavorite(id);

  useEffect(() => {
    let cancelled = false;
    fetchMovieById(id)
      .then((data) => {
        if (!cancelled) setMovie(data);
      })
      .catch(() => {
        if (!cancelled) setMovie(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!showFavNotification) return;
    const timer = setTimeout(() => setShowFavNotification(false), 3000);
    return () => clearTimeout(timer);
  }, [showFavNotification]);

  const handleFavoriteClick = async () => {
    const result = await toggle();
    if (result === 'unauthenticated') {
      setAuthOpen(true);
    } else if (result === 'added') {
      setShowFavNotification(true);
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
          <Poster src={movie.posterUrl} alt={movie.title} className={styles.poster} />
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
            {isValidYouTubeId(movie.trailerYouTubeId) && (
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => setTrailerOpen(true)}
              >
                <span className={styles.btnIcon}>▶</span>
                Смотреть трейлер
              </button>
            )}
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

export function MoviePage() {
  const { movieId } = useParams<{ movieId: string }>();
  const id = movieId ? parseInt(movieId, 10) : NaN;

  if (!Number.isFinite(id)) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>Фильм не найден</p>
      </div>
    );
  }

  return <MovieDetails key={id} id={id} />;
}
