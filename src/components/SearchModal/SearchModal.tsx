import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMovies } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { Modal } from '@/components/Modal/Modal';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import styles from './SearchModal.module.css';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export function SearchModal({ isOpen, onClose, initialQuery }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    setQuery(initialQuery ?? '');
  }, [initialQuery, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!query.trim()) {
      setMovies([]);
      return;
    }

    const handler = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await fetchMovies({ title: query.trim(), count: 20 });
        setMovies(data.slice(0, 5));
      } catch {
        setMovies([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [isOpen, query]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setMovies([]);
    try {
      const data = await fetchMovies({ title: query.trim(), count: 20 });
      setMovies(data.slice(0, 5));
    } catch {
      setMovies([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovieClick = (movieId: number) => {
    onClose();
    navigate(`/movie/${movieId}`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Поиск фильмов">
      <form onSubmit={handleSearch} className={styles.form}>
        <div className={styles.inputWrap}>
          <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск"
            className={styles.input}
            autoFocus
          />
        </div>
        <button type="submit" className={styles.button} disabled={isLoading}>
          {isLoading ? 'Поиск...' : 'Найти'}
        </button>
      </form>
      <div className={styles.results}>
        {movies.length === 0 && !isLoading && query && (
          <p className={styles.empty}>Ничего не найдено</p>
        )}
        {movies.map((movie) => (
          <div key={movie.id} onClick={() => handleMovieClick(movie.id)}>
            <MovieCard movie={movie} compact />
          </div>
        ))}
      </div>
    </Modal>
  );
}
