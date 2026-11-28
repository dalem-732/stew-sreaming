import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMovies } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import styles from './GenrePage.module.css';

const PAGE_SIZE = 10;

function GenreMovies({ genre }: { genre: string }) {
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMovies({ genre, page: 1, count: PAGE_SIZE })
      .then((data) => {
        if (cancelled) return;
        setMovies(data);
        setHasMore(data.length === PAGE_SIZE);
      })
      .catch(() => {
        if (cancelled) return;
        setMovies([]);
        setHasMore(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [genre]);

  const handleBack = () => {
    navigate('/genres');
  };

  const handleLoadMore = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setLoading(true);
    fetchMovies({ genre, page: nextPage, count: PAGE_SIZE })
      .then((data) => {
        setMovies((prev) => [...prev, ...data]);
        setHasMore(data.length === PAGE_SIZE);
        setPage(nextPage);
      })
      .catch(() => setHasMore(false))
      .finally(() => setLoading(false));
  };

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

export function GenrePage() {
  const { genreName } = useParams<{ genreName: string }>();
  const genre = genreName ?? '';

  if (!genre) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>Жанр не указан</p>
      </div>
    );
  }

  return <GenreMovies key={genre} genre={genre} />;
}
