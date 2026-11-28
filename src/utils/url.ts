const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export function toSafeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(url.protocol)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function toCssUrl(value: unknown): string | null {
  const safe = toSafeImageUrl(value);
  if (!safe) return null;
  const encoded = safe.replace(/["'()\\\s]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`
  );
  return `url("${encoded}")`;
}
