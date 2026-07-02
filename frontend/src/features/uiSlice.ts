import { createSlice } from '@reduxjs/toolkit';

interface Notification {
  id: string;
  message: string;
  read: boolean;
  timestamp: number;
}

interface UiState {
  darkMode: boolean;
  notifications: Notification[];
}

const initialState: UiState = {
  darkMode: localStorage.getItem('darkMode') === 'true',
  notifications: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', String(state.darkMode));
    },
    addNotification: (state, action) => {
      state.notifications.unshift({
        id: Date.now().toString(),
        message: action.payload,
        read: false,
        timestamp: Date.now(),
      });
    },
    markAllRead: (state) => {
      state.notifications.forEach((n) => (n.read = true));
    },
  },
});

export const { toggleDarkMode, addNotification, markAllRead } = uiSlice.actions;
export default uiSlice.reducer;
