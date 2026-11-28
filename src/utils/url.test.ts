import { toCssUrl, toSafeImageUrl } from './url';

describe('toSafeImageUrl', () => {
  it('allows http and https', () => {
    expect(toSafeImageUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(toSafeImageUrl('http://example.com/a.jpg')).toBe('http://example.com/a.jpg');
  });

  it('trims whitespace and encodes spaces', () => {
    expect(toSafeImageUrl('  https://example.com/a b.jpg ')).toBe(
      'https://example.com/a%20b.jpg'
    );
  });

  it.each([
    'javascript:alert(1)',
    'data:image/svg+xml,<svg/>',
    'file:///etc/passwd',
    'ftp://example.com/a.jpg',
    '//example.com/a.jpg',
    '/relative/path.jpg',
    'not a url',
    '',
    '   ',
  ])('rejects %j', (value) => {
    expect(toSafeImageUrl(value)).toBeNull();
  });

  it('rejects non-strings', () => {
    expect(toSafeImageUrl(undefined)).toBeNull();
    expect(toSafeImageUrl(null)).toBeNull();
    expect(toSafeImageUrl(42)).toBeNull();
  });
});

describe('toCssUrl', () => {
  it('wraps a safe url in a quoted css url', () => {
    expect(toCssUrl('https://example.com/a.jpg')).toBe('url("https://example.com/a.jpg")');
  });

  it('escapes characters that could break out of the css url', () => {
    const result = toCssUrl("https://example.com/a.jpg?x=');background:red;(\"");
    expect(result).not.toBeNull();
    const inner = result!.slice('url("'.length, -'")'.length);
    expect(inner).not.toMatch(/["'()\\\s]/);
    expect(result!.startsWith('url("https://example.com/a.jpg?x=')).toBe(true);
  });

  it('returns null for unsafe urls', () => {
    expect(toCssUrl('javascript:alert(1)')).toBeNull();
    expect(toCssUrl(undefined)).toBeNull();
  });
});
