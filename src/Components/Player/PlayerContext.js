import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setPlaying } from '../../store/playerSlice';

// Imperative access to the one global player: seeking, the YouTube API, fullscreen,
// the on-screen indicator, and the "slot" element the watch page reserves for it.
const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const dispatch = useDispatch();
  const playerRef = useRef(null); // ReactPlayer instance
  const videoBoxRef = useRef(null); // element that goes fullscreen
  const [slot, setSlot] = useState(null);
  const [osd, setOsd] = useState(null);

  const flash = useCallback((text, icon = null) => setOsd({ text, icon, id: Date.now() }), []);
  const clearOsd = useCallback(() => setOsd(null), []);

  const getTime = useCallback(() => playerRef.current?.getCurrentTime?.() || 0, []);
  const getDuration = useCallback(() => playerRef.current?.getDuration?.() || 0, []);
  // The raw YouTube IFrame API player (mute, playback rate, ...); null until ready.
  const getYoutube = useCallback(() => playerRef.current?.getInternalPlayer?.() || null, []);

  const seekTo = useCallback((seconds) => {
    const player = playerRef.current;
    if (!player) return;
    const duration = player.getDuration?.() || Infinity;
    player.seekTo(Math.max(0, Math.min(seconds, duration - 0.5)), 'seconds');
  }, []);

  const playAt = useCallback(
    (seconds) => {
      seekTo(seconds);
      dispatch(setPlaying(true));
    },
    [seekTo, dispatch]
  );

  const value = useMemo(
    () => ({ playerRef, videoBoxRef, slot, setSlot, osd, flash, clearOsd, getTime, getDuration, getYoutube, seekTo, playAt }),
    [slot, osd, flash, clearOsd, getTime, getDuration, getYoutube, seekTo, playAt]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = () => useContext(PlayerContext);
