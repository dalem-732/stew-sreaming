import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { checkAuth } from '@/store/slices/authSlice';
import { Layout } from '@/components/Layout/Layout';
import { HomePage } from '@/pages/HomePage/HomePage';
import { GenresPage } from '@/pages/GenresPage/GenresPage';
import { GenrePage } from '@/pages/GenrePage/GenrePage';
import { MoviePage } from '@/pages/MoviePage/MoviePage';
import { AccountPage } from '@/pages/AccountPage/AccountPage';

function App() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (status !== 'ready') {
    return (
      <div
        role="status"
        style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}
      >
        Загрузка...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="genres" element={<GenresPage />} />
          <Route path="genres/:genreName" element={<GenrePage />} />
          <Route path="movie/:movieId" element={<MoviePage />} />
          <Route path="account" element={<AccountPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
