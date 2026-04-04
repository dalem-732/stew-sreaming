import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRandomMovie, fetchTop10 } from '@/api/movies';
import { addToFavorites, removeFromFavorites } from '@/api/favorites';
import type { Movie } from '@/types/movie';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { TrailerModal } from '@/components/TrailerModal/TrailerModal';
import { setUser } from '@/store/slices/authSlice';
import styles from './HomePage.module.css';

export function HomePage() {
  const [randomMovie, setRandomMovie] = useState<Movie | null>(null);
  const [topMovies, setTopMovies] = useState<Movie[]>([]);
  const [loadingRandom, setLoadingRandom] = useState(true);
  const [loadingTop, setLoadingTop] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  const isFavorite = useMemo(() => {
    if (!isAuthenticated || !randomMovie) return false;
    return user?.favorites?.some((fav) => String(fav) === String(randomMovie.id)) ?? false;
  }, [isAuthenticated, randomMovie, user?.favorites]);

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
    loadRandom();
  }, []);

  useEffect(() => {
    fetchTop10()
      .then(setTopMovies)
      .catch(() => setTopMovies([]))
      .finally(() => setLoadingTop(false));
  }, []);

  const handleAboutMovie = () => {
    if (!randomMovie) return;
    navigate(`/movie/${randomMovie.id}`);
  };

  const handleToggleFavorite = async () => {
    if (!randomMovie) return;
    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await removeFromFavorites(randomMovie.id);
        const newFavorites = user!.favorites.filter(fav => fav !== String(randomMovie.id));
        dispatch(setUser({ ...user!, favorites: newFavorites }));
      } else {
        await addToFavorites(randomMovie.id);
        const newFavorites = [...user!.favorites, String(randomMovie.id)];
        dispatch(setUser({ ...user!, favorites: newFavorites }));
      }
    } catch (error) {
      console.error('Ошибка при изменении избранного:', error);
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div
          className={styles.heroBackdrop}
          style={{
            backgroundImage: randomMovie?.backdropUrl || randomMovie?.posterUrl
              ? `linear-gradient(to right, rgba(26, 26, 26, 0.95) 0%, rgba(26, 26, 26, 0.6) 50%, transparent 70%), url(${randomMovie?.backdropUrl || randomMovie?.posterUrl})`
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
                  <svg
                    className={styles.heroRatingStar}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                      fill="currentColor"
                    />
                  </svg>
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
                  <button type="button" className={styles.btnPrimary} onClick={() => setTrailerOpen(true)}>
                    <span className={styles.btnIcon}>▶</span>
                    Трейлер
                  </button>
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
                    {favoriteLoading ? (
                      '...'
                    ) : (
                      <svg
                        width="68"
                        height="56"
                        viewBox="0 0 68 56"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <rect width="68" height="56" rx="28" fill="#333333" />
                        <rect
                          x="0.5"
                          y="0.5"
                          width="67"
                          height="55"
                          rx="27.5"
                          stroke="black"
                          strokeOpacity="0.4"
                        />
                        <path
                          d="M38.5 19C41.5376 19 44 21.5 44 25C44 32 36.5 36 34 37.5C31.5 36 24 32 24 25C24 21.5 26.5 19 29.5 19C31.36 19 33 20 34 21C35 20 36.64 19 38.5 19ZM34.9339 34.6038C35.8155 34.0485 36.61 33.4955 37.3549 32.9029C40.3337 30.533 42 27.9435 42 25C42 22.6408 40.463 21 38.5 21C37.4241 21 36.2593 21.5691 35.4142 22.4142L34 23.8284L32.5858 22.4142C31.7407 21.5691 30.5759 21 29.5 21C27.5591 21 26 22.6565 26 25C26 27.9435 27.6663 30.533 30.6451 32.9029C31.39 33.4955 32.1845 34.0485 33.0661 34.6038C33.3646 34.7919 33.6611 34.9729 34 35.1752C34.3389 34.9729 34.6354 34.7919 34.9339 34.6038Z"
                          fill="white"
                        />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={loadRandom}
                    aria-label="Смотреть другой фильм"
                  >
                    <svg
                      width="68"
                      height="56"
                      viewBox="0 0 68 56"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <rect width="68" height="56" rx="28" fill="#333333" />
                      <rect
                        x="0.5"
                        y="0.5"
                        width="67"
                        height="55"
                        rx="27.5"
                        stroke="black"
                        strokeOpacity="0.4"
                      />
                      <path
                        d="M34 20C36.7486 20 39.1749 21.3863 40.6156 23.5H38V25.5H44V19.5H42V21.9994C40.1762 19.5717 37.2724 18 34 18C28.4771 18 24 22.4771 24 28H26C26 23.5817 29.5817 20 34 20ZM42 28C42 32.4183 38.4183 36 34 36C31.2514 36 28.8251 34.6137 27.3844 32.5H30V30.5H24V36.5H26V34.0006C27.8238 36.4283 30.7276 38 34 38C39.5228 38 44 33.5228 44 28H42Z"
                        fill="white"
                      />
                    </svg>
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
