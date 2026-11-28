import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { fetchMovies } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { Poster } from '@/components/Poster/Poster';
import { SearchIcon } from '@/components/Icons/Icons';
import styles from './HeaderSearch.module.css';

export const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_FETCH_COUNT = 20;
const SEARCH_RESULTS_LIMIT = 5;

function buildMeta(movie: Movie): string[] {
  const parts = [
    movie.relaseYear != null ? String(movie.relaseYear) : null,
    movie.genres?.[0] ?? null,
    movie.runtime ? `${movie.runtime} мин` : null,
  ].filter((part): part is string => Boolean(part));
  return parts.flatMap((part, index) => (index === 0 ? [part] : ['•', part]));
}

export function HeaderSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const title = query.trim();
    if (!title) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setIsOpen(true);
      try {
        const data = await fetchMovies(
          { title, count: SEARCH_FETCH_COUNT },
          controller.signal
        );
        setResults(data.slice(0, SEARCH_RESULTS_LIMIT));
        setIsLoading(false);
      } catch (error) {
        if (axios.isCancel(error) || controller.signal.aborted) return;
        setResults([]);
        setIsLoading(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setIsLoading(false);
      setIsOpen(false);
    }
  };

  const handleResultClick = (movieId: number) => {
    setIsOpen(false);
    setQuery('');
    setResults([]);
    navigate(`/movie/${movieId}`);
  };

  const showDropdown = isOpen && query.trim() !== '';

  return (
    <div className={styles.searchWrap} ref={wrapRef} role="search">
      <SearchIcon className={styles.searchIcon} />
      <input
        type="text"
        className={styles.searchInput}
        placeholder="Поиск"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => query.trim() && setIsOpen(true)}
        aria-label="Поиск"
        autoComplete="off"
        enterKeyHint="search"
      />
      {showDropdown && (
        <div className={styles.searchDropdown}>
          {isLoading ? (
            <div className={styles.searchLoading}>Загрузка...</div>
          ) : results.length === 0 ? (
            <div className={styles.searchEmpty}>Ничего не найдено</div>
          ) : (
            <div className={styles.searchResults}>
              {results.map((movie) => (
                <button
                  key={movie.id}
                  type="button"
                  className={styles.searchResultItem}
                  onClick={() => handleResultClick(movie.id)}
                >
                  <div className={styles.resultPoster}>
                    <Poster src={movie.posterUrl} alt={movie.title} />
                  </div>
                  <div className={styles.resultInfo}>
                    <div className={styles.resultTitle}>{movie.title}</div>
                    <div className={styles.resultMeta}>
                      {buildMeta(movie).map((part, index) => (
                        <span key={index}>{part}</span>
                      ))}
                    </div>
                  </div>
                  {movie.tmdbRating != null && (
                    <div className={styles.resultRating}>
                      {movie.tmdbRating.toFixed(1)}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
