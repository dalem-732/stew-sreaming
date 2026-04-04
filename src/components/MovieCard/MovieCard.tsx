import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';
import styles from './MovieCard.module.css';

interface MovieCardProps {
  movie: Movie;
  compact?: boolean;
  rank?: number;
  variant?: 'default' | 'top10';
  onRemove?: (id: number) => void;
}

export function MovieCard({ movie, compact, rank, variant = 'default', onRemove }: MovieCardProps) {
  const posterUrl = movie.posterUrl || '';
  const rating = movie.tmdbRating != null ? movie.tmdbRating : null;
  const showInfo = !compact && variant !== 'top10';
  const showRating = !compact && variant === 'default' && rating != null;

  let cardClass = styles.card;
  if (compact) cardClass = `${styles.card} ${styles.cardCompact}`;
  if (!compact && variant === 'top10') cardClass = `${styles.card} ${styles.cardTop10}`;

  return (
    <Link to={`/movie/${movie.id}`} className={cardClass}>
      <div className={styles.posterWrap}>
        {rank != null && <span className={styles.rank}>{rank}</span>}
        <img
          src={posterUrl}
          alt={movie.title}
          className={styles.poster}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect fill="%233b394d" width="200" height="300"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23b3b3b3" font-size="14">Нет постера</text></svg>';
          }}
        />
        {onRemove && (
          <button
            type="button"
            className={styles.removeButton}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onRemove(movie.id);
            }}
            aria-label="Удалить из избранного"
          >
            ×
          </button>
        )}
        {showRating && <span className={styles.rating}>{rating!.toFixed(1)}</span>}
      </div>
      {showInfo && (
        <div className={styles.info}>
          <h3 className={styles.title}>{movie.title}</h3>
          {movie.relaseYear != null && (
            <span className={styles.year}>{movie.relaseYear}</span>
          )}
        </div>
      )}
    </Link>
  );
}
