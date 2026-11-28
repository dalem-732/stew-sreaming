import { Link } from 'react-router-dom';
import type { GenreItem } from '@/types/genre';
import { toCssUrl } from '@/utils/url';
import styles from './GenreCard.module.css';

interface GenreCardProps {
  genre: GenreItem;
}

export function GenreCard({ genre }: GenreCardProps) {
  const backgroundImage = toCssUrl(genre.imageUrl);

  return (
    <Link
      to={`/genres/${encodeURIComponent(genre.name)}`}
      className={styles.card}
    >
      <div
        className={styles.image}
        style={backgroundImage ? { backgroundImage } : undefined}
      />
      <span className={styles.name}>{genre.name}</span>
    </Link>
  );
}
