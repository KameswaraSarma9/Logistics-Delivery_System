import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice';
import orderReducer from '../features/orderSlice';
import uiReducer from '../features/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    orders: orderReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
