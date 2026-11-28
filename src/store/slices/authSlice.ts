import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type { User } from '@/types/user';
import { fetchProfile } from '@/api/auth';

export type AuthStatus = 'idle' | 'loading' | 'ready';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  status: AuthStatus;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  status: 'idle',
};

export const checkAuth = createAsyncThunk<User | null>(
  'auth/checkProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProfile();
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return null;
      }
      return rejectWithValue(null);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
      state.isAuthenticated = action.payload !== null;
    },
    clearUser(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = action.payload !== null;
        state.status = 'ready';
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.status = 'ready';
      });
  },
});

export const { setUser, clearUser, setLoading } = authSlice.actions;
export default authSlice.reducer;
