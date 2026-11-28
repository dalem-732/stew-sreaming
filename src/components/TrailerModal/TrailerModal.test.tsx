import { render, screen } from '@testing-library/react';
import { TrailerModal } from './TrailerModal';

describe('TrailerModal', () => {
  it('embeds the trailer for a valid youtube id', () => {
    render(<TrailerModal isOpen onClose={() => {}} youtubeId="dQw4w9WgXcQ" title="Film" />);
    expect(screen.getByTitle('Трейлер')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'
    );
  });

  it.each([undefined, '', 'bad id', 'x" onload="alert(1)'])('renders nothing for %j', (id) => {
    const { container } = render(
      <TrailerModal isOpen onClose={() => {}} youtubeId={id} title="Film" />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
