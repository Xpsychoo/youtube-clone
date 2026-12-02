import { createSlice } from '@reduxjs/toolkit';

// Preferences that last across visits (persisted to localStorage in Store.js).
const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    ambientMode: true, // soft glow from the video's colours behind the player
  },
  reducers: {
    toggleAmbientMode(state) {
      state.ambientMode = !state.ambientMode;
    },
  },
});

export const { toggleAmbientMode } = settingsSlice.actions;
export default settingsSlice.reducer;
