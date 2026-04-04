import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMovies } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import styles from './GenrePage.module.css';

const PAGE_SIZE = 10;

export function GenrePage() {
  const { genreName } = useParams<{ genreName: string }>();
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);

  const genre = genreName ? decodeURIComponent(genreName) : '';

  const loadPage = useCallback(
    (pageNum: number, append: boolean): Promise<void> => {
      if (!genre) return Promise.resolve();
      setLoading(true);
      return fetchMovies({
        genre,
        page: pageNum,
        count: PAGE_SIZE,
      })
        .then((data) => {
          setMovies((prev) => (append ? [...prev, ...data] : data));
          setHasMore(data.length === PAGE_SIZE);
        })
        .catch(() => {
          setHasMore(false);
          if (!append) setMovies([]);
        })
        .finally(() => setLoading(false));
    },
    [genre]
  );

  useEffect(() => {
    setPage(1);
    setMovies([]);
    setHasMore(true);
    if (genre) loadPage(1, false);
  }, [genre, loadPage]);

  const handleBack = () => {
    navigate('/genres');
  };

  const handleLoadMore = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    loadPage(nextPage, true).then(() => {
      setPage(nextPage);
    });
  };

  if (!genre) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>Жанр не указан</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <button type="button" className={styles.backButton} onClick={handleBack}>
          ← Назад
        </button>
        <h1 className={styles.title}>{genre}</h1>
      </div>

      <div className={styles.grid}>
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {loading && movies.length > 0 && (
        <p className={styles.loading}>Загрузка...</p>
      )}
      {!loading && movies.length === 0 && (
        <p className={styles.empty}>В этом жанре фильмов не найдено</p>
      )}
      {!loading && hasMore && movies.length > 0 && (
        <div className={styles.moreRow}>
          <button type="button" className={styles.moreButton} onClick={handleLoadMore}>
            Показать ещё
          </button>
        </div>
      )}
      {!hasMore && movies.length > 0 && (
        <p className={styles.loading}>Больше фильмов нет</p>
      )}
    </div>
  );
}

