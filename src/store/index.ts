import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearUser } from './slices/authSlice';
import { setUnauthorizedHandler } from '@/api/client';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

setUnauthorizedHandler(() => {
  if (store.getState().auth.isAuthenticated) {
    store.dispatch(clearUser());
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
