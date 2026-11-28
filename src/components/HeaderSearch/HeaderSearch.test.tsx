import { act, fireEvent, screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HeaderSearch, SEARCH_DEBOUNCE_MS } from './HeaderSearch';
import * as moviesApi from '@/api/movies';
import { renderWithProviders } from '@/test/render';
import type { Movie } from '@/types/movie';

vi.mock('@/api/movies', () => ({
  fetchMovies: vi.fn(),
}));

function movie(id: number, title: string): Movie {
  return { id, title, relaseYear: 2000 + id, genres: ['drama'], runtime: 100, tmdbRating: 7.5 };
}

function LocationProbe() {
  return <div data-testid="location">{useLocation().pathname}</div>;
}

function renderSearch() {
  return renderWithProviders(
    <>
      <HeaderSearch />
      <Routes>
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </>
  );
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('HeaderSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(moviesApi.fetchMovies).mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a visible text input', () => {
    renderSearch();
    expect(screen.getByRole('textbox', { name: 'Поиск' })).toBeInTheDocument();
  });

  it('debounces requests and only sends the last query', async () => {
    renderSearch();
    const input = screen.getByRole('textbox', { name: 'Поиск' });
    fireEvent.change(input, { target: { value: 'm' } });
    await advance(SEARCH_DEBOUNCE_MS - 50);
    fireEvent.change(input, { target: { value: 'ma' } });
    await advance(SEARCH_DEBOUNCE_MS - 50);
    expect(moviesApi.fetchMovies).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'mat' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(moviesApi.fetchMovies).toHaveBeenCalledTimes(1);
    expect(vi.mocked(moviesApi.fetchMovies).mock.calls[0][0]).toEqual({ title: 'mat', count: 20 });
  });

  it('shows at most five results with title and rating', async () => {
    vi.mocked(moviesApi.fetchMovies).mockResolvedValue(
      Array.from({ length: 8 }, (_, i) => movie(i + 1, `Film ${i + 1}`))
    );
    renderSearch();
    fireEvent.change(screen.getByRole('textbox', { name: 'Поиск' }), { target: { value: 'film' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getAllByRole('button')).toHaveLength(5);
    expect(screen.getByText('Film 1')).toBeInTheDocument();
    expect(screen.getAllByText('7.5')).toHaveLength(5);
  });

  it('shows an empty state when nothing is found', async () => {
    renderSearch();
    fireEvent.change(screen.getByRole('textbox', { name: 'Поиск' }), { target: { value: 'zzz' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText('Ничего не найдено')).toBeInTheDocument();
  });

  it('shows an empty state when the request fails', async () => {
    vi.mocked(moviesApi.fetchMovies).mockRejectedValue(new Error('network'));
    renderSearch();
    fireEvent.change(screen.getByRole('textbox', { name: 'Поиск' }), { target: { value: 'zzz' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText('Ничего не найдено')).toBeInTheDocument();
  });

  it('does not request anything for a blank query and closes the list when cleared', async () => {
    vi.mocked(moviesApi.fetchMovies).mockResolvedValue([movie(1, 'Film 1')]);
    renderSearch();
    const input = screen.getByRole('textbox', { name: 'Поиск' });
    fireEvent.change(input, { target: { value: '   ' } });
    await advance(SEARCH_DEBOUNCE_MS * 2);
    expect(moviesApi.fetchMovies).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'film' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText('Film 1')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '' } });
    expect(screen.queryByText('Film 1')).not.toBeInTheDocument();
  });

  it('navigates to the movie and resets the field on click', async () => {
    vi.mocked(moviesApi.fetchMovies).mockResolvedValue([movie(7, 'Film 7')]);
    renderSearch();
    const input = screen.getByRole('textbox', { name: 'Поиск' });
    fireEvent.change(input, { target: { value: 'film' } });
    await advance(SEARCH_DEBOUNCE_MS);
    fireEvent.click(screen.getByText('Film 7'));
    expect(screen.getByTestId('location')).toHaveTextContent('/movie/7');
    expect(input).toHaveValue('');
    expect(screen.queryByText('Film 7')).not.toBeInTheDocument();
  });

  it('closes the list on Escape', async () => {
    vi.mocked(moviesApi.fetchMovies).mockResolvedValue([movie(1, 'Film 1')]);
    renderSearch();
    fireEvent.change(screen.getByRole('textbox', { name: 'Поиск' }), { target: { value: 'film' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText('Film 1')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Film 1')).not.toBeInTheDocument();
  });
});
