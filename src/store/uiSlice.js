import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedCategory: 'New',
  isSidebar: true, // docked sidebar: full width vs. mini rail
  isDrawerOpen: false, // overlay sidebar on the watch page and small screens
  overlay: null, // 'palette' | 'shortcuts' | null
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSelectedCategory(state, { payload }) {
      state.selectedCategory = payload;
    },
    toggleSidebar(state) {
      state.isSidebar = !state.isSidebar;
    },
    setDrawer(state, { payload }) {
      state.isDrawerOpen = payload;
    },
    openOverlay(state, { payload }) {
      state.overlay = payload;
    },
    closeOverlay(state) {
      state.overlay = null;
    },
  },
});

export const { setSelectedCategory, toggleSidebar, setDrawer, openOverlay, closeOverlay } = uiSlice.actions;
export default uiSlice.reducer;
