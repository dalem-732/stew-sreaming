import type { GenreItem } from '@/types/genre';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400';

const genreImageMap: Record<string, string> = {
  drama: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400',
  comedy: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400',
  action: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400',
  thriller: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400',
  horror: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400',
  romance: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400',
  'sci-fi': 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400',
  fantasy: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400',
  animation: 'https://images.unsplash.com/photo-1612531386530-97286d97c2b2?w=400',
  documentary: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400',
};

export function getGenreImageUrl(genreName: string): string {
  const key = genreName.toLowerCase().replace(/\s+/g, '-');
  return genreImageMap[key] || PLACEHOLDER_IMAGE;
}

export function mapGenresToItems(genreNames: string[]): GenreItem[] {
  return genreNames.map((name) => ({
    name,
    imageUrl: getGenreImageUrl(name),
  }));
}
