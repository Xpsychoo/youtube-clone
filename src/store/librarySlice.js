import { createSlice } from '@reduxjs/toolkit';
import { pickImage } from '../Utils/format';

// Everything the user "owns": watch history, likes and subscriptions.
// There's no sign-in, so this is persisted to localStorage (see Store.js).
const HISTORY_LIMIT = 200;

// Subscriptions used to be a plain list of channel ids under this key.
const readLegacySubscriptions = () => {
  try {
    const ids = JSON.parse(localStorage.getItem('subscriptions')) || [];
    return ids.filter((id) => typeof id === 'string').map((channelId) => ({ channelId }));
  } catch (e) {
    return [];
  }
};

const initialState = {
  history: {}, // videoId -> video + { progress, duration, watchedAt }
  isHistoryPaused: false,
  liked: {}, // videoId -> video + { likedAt }
  disliked: {}, // videoId -> true
  subscriptions: readLegacySubscriptions(), // [{ channelId, title, avatar }]
};

// Keeps only what the cards need, in the same shape the API uses, so <Videocard> can render it.
export const toLibraryVideo = (video) => {
  const thumb = pickImage(video.thumbnails);
  const author = video.author;
  const avatar = author && pickImage(author.avatar);
  return {
    videoId: video.videoId,
    title: video.title,
    lengthSeconds: Number(video.lengthSeconds) || null,
    thumbnails: thumb ? [{ url: thumb }] : [],
    author: author
      ? {
          title: author.title,
          channelId: author.channelId,
          avatar: avatar ? [{ url: avatar }] : [],
          badges: (author.badges || []).map((badge) => ({ type: badge?.type })),
        }
      : null,
  };
};

// Fraction watched (0..1) of a history entry.
export const watchedFraction = (entry) => {
  const duration = entry?.duration || entry?.lengthSeconds;
  return entry?.progress && duration ? Math.min(1, entry.progress / duration) : 0;
};

// Where to pick a video back up, or 0 to start from the beginning.
export const resumePoint = (entry) => {
  const progress = entry?.progress || 0;
  const duration = entry?.duration || entry?.lengthSeconds || 0;
  if (progress < 10) return 0;
  if (duration && progress > duration - 20) return 0; // finished: start over
  return Math.floor(progress);
};

const pruneHistory = (history) => {
  const ids = Object.keys(history);
  if (ids.length <= HISTORY_LIMIT) return;
  ids
    .sort((a, b) => history[a].watchedAt - history[b].watchedAt)
    .slice(0, ids.length - HISTORY_LIMIT)
    .forEach((id) => delete history[id]);
};

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    recordWatch(state, { payload: video }) {
      if (state.isHistoryPaused || !video?.videoId) return;
      state.history[video.videoId] = { ...state.history[video.videoId], ...video, watchedAt: Date.now() };
      pruneHistory(state.history);
    },
    saveProgress(state, { payload: { videoId, progress, duration } }) {
      const entry = state.history[videoId];
      if (state.isHistoryPaused || !entry) return;
      entry.progress = Math.floor(progress);
      if (duration) entry.duration = Math.floor(duration);
    },
    removeFromHistory(state, { payload: videoId }) {
      delete state.history[videoId];
    },
    clearHistory(state) {
      state.history = {};
    },
    toggleHistoryPaused(state) {
      state.isHistoryPaused = !state.isHistoryPaused;
    },
    setReaction(state, { payload: { video, reaction } }) {
      const id = video.videoId;
      delete state.liked[id];
      delete state.disliked[id];
      if (reaction === 'like') state.liked[id] = { ...video, likedAt: Date.now() };
      if (reaction === 'dislike') state.disliked[id] = true;
    },
    toggleSubscription(state, { payload: channel }) {
      const index = state.subscriptions.findIndex((sub) => sub.channelId === channel.channelId);
      if (index >= 0) state.subscriptions.splice(index, 1);
      else state.subscriptions.push(channel);
    },
    // Fills in the name/avatar of a subscription saved without them (older versions stored ids only).
    refreshSubscription(state, { payload: channel }) {
      const sub = state.subscriptions.find((s) => s.channelId === channel.channelId);
      if (sub && channel.title) Object.assign(sub, channel);
    },
  },
});

export const {
  recordWatch,
  saveProgress,
  removeFromHistory,
  clearHistory,
  toggleHistoryPaused,
  setReaction,
  toggleSubscription,
  refreshSubscription,
} = librarySlice.actions;
export default librarySlice.reducer;
