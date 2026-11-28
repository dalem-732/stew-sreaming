import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';
import { Poster } from '@/components/Poster/Poster';
import styles from './MovieCard.module.css';

interface MovieCardProps {
  movie: Movie;
  rank?: number;
  variant?: 'default' | 'top10';
  onRemove?: (id: number) => void;
}

export function MovieCard({ movie, rank, variant = 'default', onRemove }: MovieCardProps) {
  const rating = movie.tmdbRating != null ? movie.tmdbRating : null;
  const isTop10 = variant === 'top10';
  const showRating = !isTop10 && rating != null;
  const cardClass = isTop10 ? `${styles.card} ${styles.cardTop10}` : styles.card;

  return (
    <Link to={`/movie/${movie.id}`} className={cardClass}>
      <div className={styles.posterWrap}>
        {rank != null && <span className={styles.rank}>{rank}</span>}
        <Poster src={movie.posterUrl} alt={movie.title} className={styles.poster} />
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
        {showRating && <span className={styles.rating}>{rating.toFixed(1)}</span>}
      </div>
      {!isTop10 && (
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
