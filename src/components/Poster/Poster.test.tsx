import { fireEvent, render, screen } from '@testing-library/react';
import { Poster } from './Poster';
import { POSTER_PLACEHOLDER } from '@/utils/placeholders';

describe('Poster', () => {
  it('renders a lazy image for a safe url', () => {
    render(<Poster src="https://example.com/p.jpg" alt="Film" />);
    const img = screen.getByAltText('Film');
    expect(img).toHaveAttribute('src', 'https://example.com/p.jpg');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it.each(['javascript:alert(1)', undefined, ''])('uses the placeholder for %j', (src) => {
    render(<Poster src={src} alt="Film" />);
    expect(screen.getByAltText('Film')).toHaveAttribute('src', POSTER_PLACEHOLDER);
  });

  it('falls back to the placeholder when loading fails', () => {
    render(<Poster src="https://example.com/p.jpg" alt="Film" />);
    const img = screen.getByAltText('Film');
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', POSTER_PLACEHOLDER);
  });
});
