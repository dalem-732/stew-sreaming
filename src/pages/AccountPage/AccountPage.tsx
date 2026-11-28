import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { clearUser } from '@/store/slices/authSlice';
import { fetchFavorites, removeFromFavorites } from '@/api/favorites';
import { logout } from '@/api/auth';
import { MovieCard } from '@/components/MovieCard/MovieCard';
import type { Movie } from '@/types/movie';
import styles from './AccountPage.module.css';

export function AccountPage() {
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [favoriteMovies, setFavoriteMovies] = useState<Movie[]>([]);
  const [loadingFav, setLoadingFav] = useState(true);
  const [activeTab, setActiveTab] = useState<'favorites' | 'settings'>('favorites');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/', { replace: true });
      return;
    }
    let cancelled = false;
    fetchFavorites()
      .then((movies) => {
        if (!cancelled) setFavoriteMovies(movies);
      })
      .catch(() => {
        if (!cancelled) setFavoriteMovies([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingFav(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate]);

  const handleRemove = async (movieId: number) => {
    try {
      await removeFromFavorites(movieId);
    } finally {
      setFavoriteMovies((prev) => prev.filter((movie) => movie.id !== movieId));
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      dispatch(clearUser());
      navigate('/', { replace: true });
    }
  };

  if (!user) return null;

  return (
    <div className={styles.page}>
      <section className={styles.section}>
        <h1 className={styles.title}>Мой аккаунт</h1>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'favorites' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('favorites')}
            role="tab"
            aria-selected={activeTab === 'favorites'}
          >
            Избранные фильмы
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'settings' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('settings')}
            role="tab"
            aria-selected={activeTab === 'settings'}
          >
            Настройка аккаунта
          </button>
        </div>

        {activeTab === 'settings' ? (
          <div className={styles.profile}>
            <p className={styles.field}>
              <span className={styles.label}>Имя:</span> {user.name}
            </p>
            <p className={styles.field}>
              <span className={styles.label}>Фамилия:</span> {user.surname}
            </p>
            <p className={styles.field}>
              <span className={styles.label}>Email:</span> {user.email}
            </p>
            <button type="button" className={styles.logoutButton} onClick={handleLogout}>
              Выйти
            </button>
          </div>
        ) : (
          <div className={styles.sectionContent}>
            {loadingFav ? (
              <p className={styles.loading}>Загрузка...</p>
            ) : favoriteMovies.length === 0 ? (
              <div className={styles.emptyBlock} />
            ) : (
              <div className={styles.grid}>
                {favoriteMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} onRemove={handleRemove} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

