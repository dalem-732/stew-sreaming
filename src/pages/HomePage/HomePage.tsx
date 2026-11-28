import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRandomMovie, fetchTop10 } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { useFavorite } from '@/hooks/useFavorite';
import { HeartButtonIcon, RefreshButtonIcon, StarIcon } from '@/components/Icons/Icons';
import { isValidYouTubeId } from '@/utils/youtube';
import { toCssUrl } from '@/utils/url';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { TrailerModal } from '@/components/TrailerModal/TrailerModal';
import styles from './HomePage.module.css';

export function HomePage() {
  const [randomMovie, setRandomMovie] = useState<Movie | null>(null);
  const [topMovies, setTopMovies] = useState<Movie[]>([]);
  const [loadingRandom, setLoadingRandom] = useState(true);
  const [loadingTop, setLoadingTop] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const navigate = useNavigate();
  const { isFavorite, isLoading: favoriteLoading, toggle } = useFavorite(randomMovie?.id);

  const runtimeText = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h <= 0) return `${m} мин`;
    return m > 0 ? `${h} ч ${m} мин` : `${h} ч`;
  };

  const formatRating = (rating: number) => rating.toFixed(1).replace('.', ',');

  const loadRandom = () => {
    setLoadingRandom(true);
    fetchRandomMovie()
      .then(setRandomMovie)
      .catch(() => setRandomMovie(null))
      .finally(() => setLoadingRandom(false));
  };

  useEffect(() => {
    let cancelled = false;
    fetchRandomMovie()
      .then((movie) => {
        if (!cancelled) setRandomMovie(movie);
      })
      .catch(() => {
        if (!cancelled) setRandomMovie(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingRandom(false);
      });
    fetchTop10()
      .then((movies) => {
        if (!cancelled) setTopMovies(movies);
      })
      .catch(() => {
        if (!cancelled) setTopMovies([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingTop(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAboutMovie = () => {
    if (!randomMovie) return;
    navigate(`/movie/${randomMovie.id}`);
  };

  const handleToggleFavorite = async () => {
    const result = await toggle();
    if (result === 'unauthenticated') setAuthOpen(true);
  };

  const backdropImage = toCssUrl(randomMovie?.backdropUrl) ?? toCssUrl(randomMovie?.posterUrl);
  const hasTrailer = isValidYouTubeId(randomMovie?.trailerYouTubeId);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div
          className={styles.heroBackdrop}
          style={{
            backgroundImage: backdropImage
              ? `linear-gradient(to right, rgba(26, 26, 26, 0.95) 0%, rgba(26, 26, 26, 0.6) 50%, transparent 70%), ${backdropImage}`
              : undefined,
          }}
        />
        <div className={styles.heroContent}>
          {loadingRandom ? (
            <p className={styles.heroLoading}>Загрузка...</p>
          ) : randomMovie ? (
            <>
              {randomMovie.tmdbRating != null && (
                <span className={styles.heroRatingPill}>
                  <StarIcon className={styles.heroRatingStar} />
                  {formatRating(randomMovie.tmdbRating)}
                </span>
              )}

              <h1 className={styles.heroTitle}>{randomMovie.title}</h1>

              <p className={styles.heroMeta}>
                {randomMovie.relaseYear != null ? randomMovie.relaseYear : ''}
                {randomMovie.genres?.[0] ? ` ${randomMovie.genres[0]}` : ''}
                {randomMovie.runtime != null ? ` · ${runtimeText(randomMovie.runtime)}` : ''}
              </p>

              {randomMovie.plot && (
                <p className={styles.heroDescription}>
                  {randomMovie.plot.length > 140 ? `${randomMovie.plot.slice(0, 140)}...` : randomMovie.plot}
                </p>
              )}

              <div className={styles.heroActions}>
                <div className={styles.heroButtons}>
                  {hasTrailer && (
                    <button type="button" className={styles.btnPrimary} onClick={() => setTrailerOpen(true)}>
                      <span className={styles.btnIcon}>▶</span>
                      Трейлер
                    </button>
                  )}
                  <button type="button" className={styles.btnSecondary} onClick={handleAboutMovie}>
                    О фильме
                  </button>
                </div>

                <div className={styles.heroIconButtons}>
                  <button
                    type="button"
                    className={isFavorite ? styles.iconButtonActive : styles.iconButton}
                    onClick={handleToggleFavorite}
                    disabled={favoriteLoading}
                    aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
                  >
                    {favoriteLoading ? '...' : <HeartButtonIcon />}
                  </button>

                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={loadRandom}
                    aria-label="Смотреть другой фильм"
                  >
                    <RefreshButtonIcon />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={loadRandom}
              disabled={loadingRandom}
            >
              {loadingRandom ? 'Загрузка...' : 'Выбрать случайный фильм'}
            </button>
          )}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Топ 10 фильмов</h2>
        {loadingTop ? (
          <p className={styles.loading}>Загрузка...</p>
        ) : (
          <div className={styles.grid}>
            {topMovies.map((movie, index) => (
              <MovieCard key={movie.id} movie={movie} rank={index + 1} variant="top10" />
            ))}
          </div>
        )}
      </section>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        youtubeId={randomMovie?.trailerYouTubeId}
        title={randomMovie?.title ?? ''}
      />
    </div>
  );
}
