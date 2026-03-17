import { configureStore } from '@reduxjs/toolkit';

import authReducer from '@/features/auth/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer, 
    // api: apiSlice.reducer // İleride RTK Query için
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
