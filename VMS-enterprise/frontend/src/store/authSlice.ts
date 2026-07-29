import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1',
});

interface AuthState {
  user: any | null;
  accessToken: string | null;
  refreshToken: string | null;
  isMfaRequired: boolean;
  tempToken: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  isMfaRequired: false,
  tempToken: null,
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', credentials);
      return res.data;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : 'Unable to sign in.';
      return rejectWithValue(message);
    }
  }
);

export const verifyMfa = createAsyncThunk(
  'auth/verifyMfa',
  async ({ tempToken, otp }: { tempToken: string; otp: string }) => {
    const res = await api.post('/auth/verify-otp', { tempToken, otp });
    return res.data;
  }
);

// ✨ New: visitor registration (public endpoint, no auth needed)
export const registerVisitor = createAsyncThunk(
  'auth/registerVisitor',
  async (formData: any, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register-visitor', formData);
      return res.data;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : 'Registration failed.';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        if (action.payload.mfaRequired) {
          state.isMfaRequired = true;
          state.tempToken = action.payload.tempToken;
        } else {
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.user = action.payload.user;
          state.isMfaRequired = false;
          localStorage.setItem('accessToken', action.payload.accessToken);
          localStorage.setItem('refreshToken', action.payload.refreshToken);
        }
      })
      .addCase(verifyMfa.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.isMfaRequired = false;
        state.tempToken = null;
        localStorage.setItem('accessToken', action.payload.accessToken);
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;