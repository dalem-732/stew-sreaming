const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function isValidYouTubeId(value: unknown): value is string {
  return typeof value === 'string' && YOUTUBE_ID_PATTERN.test(value);
}

export function getYouTubeEmbedUrl(value: unknown): string | null {
  if (!isValidYouTubeId(value)) return null;
  return `https://www.youtube.com/embed/${value}?autoplay=1`;
}
