import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import { visitorApi } from '../api/visitorApi';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    [visitorApi.reducerPath]: visitorApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(visitorApi.middleware),
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;