import { getYouTubeEmbedUrl, isValidYouTubeId } from './youtube';

describe('isValidYouTubeId', () => {
  it('accepts an 11 character id', () => {
    expect(isValidYouTubeId('dQw4w9WgXcQ')).toBe(true);
    expect(isValidYouTubeId('a_b-C1d2E3f')).toBe(true);
  });

  it.each([
    '',
    'short',
    'dQw4w9WgXcQ1',
    'dQw4w9WgXc/',
    'dQw4w9WgX?Q',
    'dQw4w9 gXcQ',
    '"><script>',
    '../../evil',
  ])('rejects %j', (value) => {
    expect(isValidYouTubeId(value)).toBe(false);
  });

  it('rejects non-strings', () => {
    expect(isValidYouTubeId(undefined)).toBe(false);
    expect(isValidYouTubeId(null)).toBe(false);
    expect(isValidYouTubeId(12345678901)).toBe(false);
  });
});

describe('getYouTubeEmbedUrl', () => {
  it('builds an embed url for a valid id', () => {
    expect(getYouTubeEmbedUrl('dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'
    );
  });

  it('returns null for an invalid id', () => {
    expect(getYouTubeEmbedUrl('x?autoplay=0&evil=1')).toBeNull();
    expect(getYouTubeEmbedUrl(undefined)).toBeNull();
  });
});
