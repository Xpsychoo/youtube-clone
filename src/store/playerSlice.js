import { createSlice } from '@reduxjs/toolkit';

// The one video that is playing. The player itself lives in <GlobalPlayer>, outside the
// routes, so playback carries on (as a mini player) while you browse other pages.
const initialState = {
  videoId: null,
  startAt: 0, // where the video starts when loaded; fixed per video so the player doesn't reload
  isPlaying: false,
  currentTime: 0,
  duration: 0,
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    loadVideo(state, { payload: { videoId, startAt = 0 } }) {
      state.videoId = videoId;
      state.startAt = Math.max(0, Math.floor(startAt));
      state.isPlaying = true;
      state.currentTime = state.startAt;
      state.duration = 0;
    },
    setPlaying(state, { payload }) {
      state.isPlaying = payload;
    },
    setTime(state, { payload: { currentTime, duration } }) {
      if (currentTime != null) state.currentTime = currentTime;
      if (duration) state.duration = duration;
    },
    closePlayer() {
      return initialState;
    },
  },
});

export const { loadVideo, setPlaying, setTime, closePlayer } = playerSlice.actions;
export default playerSlice.reducer;
