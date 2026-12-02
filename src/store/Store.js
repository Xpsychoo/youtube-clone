import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import storageSession from 'redux-persist/lib/storage/session';

import uiReducer from './uiSlice';
import playerReducer from './playerSlice';
import libraryReducer from './librarySlice';
import settingsReducer from './settingsSlice';

const rootReducer = combineReducers({
  // Layout choices last for the tab session; drawers and dialogs always start closed.
  ui: persistReducer({ key: 'ui', storage: storageSession, whitelist: ['selectedCategory', 'isSidebar'] }, uiReducer),
  // History, likes and subscriptions survive across visits. No `throttle`: redux-persist's throttle
  // writes one key per interval, so a like could take seconds to save and be lost on reload.
  // Writes are already infrequent (playback position is saved every 5s; live time is in `player`).
  library: persistReducer({ key: 'library', storage }, libraryReducer),
  settings: persistReducer({ key: 'settings', storage }, settingsReducer),
  // Not persisted: a reload shouldn't start a video playing on its own.
  player: playerReducer,
});

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
      }),
  });

export const store = createAppStore();
export const persistor = persistStore(store);
