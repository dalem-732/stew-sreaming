import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { User } from '@/types/user';
import { fetchProfile } from '@/api/auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isProfileChecked: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isProfileChecked: false,
};

export const checkAuth = createAsyncThunk<User | null>(
  'auth/checkProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProfile();
    } catch (error: any) {
      if (error.response?.status === 401) {
        return null; // Не авторизован, не ошибка
      }
      return rejectWithValue(null);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: { payload: User | null }) {
      state.user = action.payload;
      state.isAuthenticated = action.payload !== null;
    },
    clearUser(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
    setLoading(state, action: { payload: boolean }) {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = action.payload !== null;
        state.isProfileChecked = true;
        state.isLoading = false;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isProfileChecked = true;
        state.isLoading = false;
      });
  },
});

export const { setUser, clearUser, setLoading } = authSlice.actions;
export default authSlice.reducer;
