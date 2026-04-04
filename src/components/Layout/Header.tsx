import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { fetchMovies } from '@/api/movies';
import type { Movie } from '@/types/movie';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import styles from './Header.module.css';
import userIcon from '@/assets/user-icon.svg';
import stewLogo from '@/assets/stew-logo.svg';

export function Header() {
  const [authOpen, setAuthOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLoginClick = () => {
    if (isAuthenticated && user) {
      navigate('/account');
    } else {
      setAuthOpen(true);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearchLoading(true);
      try {
        const data = await fetchMovies({ title: searchQuery.trim(), count: 20 });
        setSearchResults(data.slice(0, 5));
        setIsSearchOpen(true);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearchLoading(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResultClick = (movieId: number) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(`/movie/${movieId}`);
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.leftGroup}>
            <Link to="/" className={styles.logo}>
              <img src={stewLogo} alt="STEW" className={styles.logoImage} />
            </Link>
            <nav className={styles.nav}>
              <Link
                to="/"
                className={
                  pathname === '/' ? styles.navLinkActive : styles.navLink
                }
              >
                Главная
              </Link>
              <Link
                to="/genres"
                className={
                  pathname.startsWith('/genres') ? styles.navLinkActive : styles.navLink
                }
              >
                <span className={styles.navLinkIcon} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" fill="currentColor" />
                  </svg>
                </span>
                <span className={styles.navLinkText}>Жанры</span>
              </Link>
            </nav>
          </div>

          <div className={styles.searchWrap} ref={searchWrapRef}>
            <button
              type="button"
              className={styles.searchButton}
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Поиск"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
            <svg
              className={styles.searchIcon}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Поиск"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim() && setIsSearchOpen(true)}
              aria-label="Поиск"
            />
            {isSearchOpen && (
              <div className={styles.searchDropdown}>
                {isSearchLoading ? (
                  <div className={styles.searchLoading}>Загрузка...</div>
                ) : searchResults.length === 0 ? (
                  <div className={styles.searchEmpty}>Ничего не найдено</div>
                ) : (
                  <div className={styles.searchResults}>
                    {searchResults.map((movie) => (
                      <button
                        key={movie.id}
                        type="button"
                        className={styles.searchResultItem}
                        onClick={() => handleResultClick(movie.id)}
                      >
                        <div className={styles.resultPoster}>
                          <img
                            src={movie.posterUrl || ''}
                            alt={movie.title}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60" viewBox="0 0 40 60"><rect fill="%233b394d" width="40" height="60"/></svg>';
                            }}
                          />
                        </div>
                        <div className={styles.resultInfo}>
                          <div className={styles.resultTitle}>{movie.title}</div>
                          <div className={styles.resultMeta}>
                            {movie.relaseYear && <span>{movie.relaseYear}</span>}
                            {movie.genres && movie.genres.length > 0 && <span>•</span>}
                            {movie.genres && movie.genres.length > 0 && <span>{movie.genres[0]}</span>}
                            {(movie.relaseYear || movie.genres?.length) && movie.runtime && <span>•</span>}
                            {movie.runtime && <span>{movie.runtime} мин</span>}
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

          <button type="button" className={styles.authButton} onClick={handleLoginClick}>
            {isAuthenticated && user ? (
              <>
                <span className={styles.userName}>{user.name}</span>
                <img src={userIcon} alt="Профиль" className={styles.userIcon} />
              </>
            ) : (
              'войти'
            )}
          </button>
        </div>
      </header>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
