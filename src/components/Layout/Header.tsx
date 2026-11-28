import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { HeaderSearch } from '@/components/HeaderSearch/HeaderSearch';
import { GenresIcon } from '@/components/Icons/Icons';
import styles from './Header.module.css';
import userIcon from '@/assets/user-icon.svg';
import stewLogo from '@/assets/stew-logo.svg';

export function Header() {
  const [authOpen, setAuthOpen] = useState(false);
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

  const isHome = pathname === '/';
  const isGenres = pathname.startsWith('/genres');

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
                className={`${styles.navLinkHome} ${isHome ? styles.navLinkActive : styles.navLink}`}
              >
                Главная
              </Link>
              <Link
                to="/genres"
                className={isGenres ? styles.navLinkActive : styles.navLink}
              >
                <span className={styles.navLinkIcon} aria-hidden="true">
                  <GenresIcon />
                </span>
                <span className={styles.navLinkText}>Жанры</span>
              </Link>
            </nav>
          </div>

          <HeaderSearch />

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
