import { useState, useEffect } from 'react';
import { fetchGenres } from '@/api/movies';
import { mapGenresToItems } from '@/utils/genreImages';
import type { GenreItem } from '@/types/genre';
import { GenreCard } from '@/components/GenreCard/GenreCard';
import styles from './GenresPage.module.css';

export function GenresPage() {
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGenres()
      .then((names) => setGenres(mapGenresToItems(names)))
      .catch(() => setGenres([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Жанры фильмов</h1>
      {loading ? (
        <p className={styles.loading}>Загрузка...</p>
      ) : (
        <div className={styles.grid}>
          {genres.map((genre) => (
            <GenreCard key={genre.name} genre={genre} />
          ))}
        </div>
      )}
    </div>
  );
}
