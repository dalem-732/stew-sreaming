import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setUser } from '@/store/slices/authSlice';
import type { User } from '@/types/user';

export function makeTestStore(user: User | null = null) {
  const store = configureStore({ reducer: { auth: authReducer } });
  if (user) store.dispatch(setUser(user));
  return store;
}

export function renderWithProviders(
  ui: ReactElement,
  { user = null, route = '/' }: { user?: User | null; route?: string } = {}
) {
  const store = makeTestStore(user);
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>
  );
  return { store, ...result };
}
