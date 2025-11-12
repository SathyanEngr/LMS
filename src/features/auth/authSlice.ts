import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchEntities } from '../../services/api';

interface AuthState {
  isAuthenticated: boolean;
  user: {
    id?: string;
    username: string;
    role: 'admin' | 'borrower' | null;
  } | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
};

// Hardcoded admin credentials
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'password123', // In a real app, this would be hashed and stored securely
};

// Thunk to login borrower by checking the borrowers list from the API
export const loginBorrower = createAsyncThunk(
  'auth/loginBorrower',
  async ({ username, password }: { username: string; password: string }, thunkAPI) => {
    try {
      // fetchEntities is available on the borrowers slice file; call it via import
      const res = await fetchEntities('borrowers', 1, 100);
      const items = Array.isArray(res.items) ? res.items : [];
      const match = items.find((b: any) => b.username === username && b.password === password);
      if (!match) {
        throw new Error('Invalid username or password');
      }
      return { id: match.id, username: match.username };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Login failed');
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ username: string; password: string }>) => {
      if (action.payload.username === ADMIN_CREDENTIALS.username) {
        state.isAuthenticated = true;
        state.user = {
          username: action.payload.username,
          role: 'admin',
        };
      }
      // Keep simple admin login here; borrower login is handled by the async thunk `loginBorrower`
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginBorrower.pending, (state) => {
        // Could set a loading flag if needed
      })
      .addCase(loginBorrower.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.user = { id: action.payload.id, username: action.payload.username, role: 'borrower' };
      })
      .addCase(loginBorrower.rejected, (state, action) => {
        // keep state as unauthenticated; error handled in UI
      });
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;