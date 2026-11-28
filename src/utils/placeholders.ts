function toDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const POSTER_PLACEHOLDER = toDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect fill="#3b394d" width="200" height="300"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#b3b3b3" font-size="14">Нет постера</text></svg>'
);
