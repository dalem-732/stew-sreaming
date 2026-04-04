import { Link } from 'react-router-dom';
import type { GenreItem } from '@/types/genre';
import styles from './GenreCard.module.css';

interface GenreCardProps {
  genre: GenreItem;
}

export function GenreCard({ genre }: GenreCardProps) {
  return (
    <Link
      to={`/genres/${encodeURIComponent(genre.name)}`}
      className={styles.card}
    >
      <div
        className={styles.image}
        style={{ backgroundImage: `url(${genre.imageUrl})` }}
      />
      <span className={styles.name}>{genre.name}</span>
    </Link>
  );
}
