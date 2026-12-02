import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import { usePlayer } from './PlayerContext';
import { setPlaying } from '../../store/playerSlice';
import { closeOverlay, openOverlay } from '../../store/uiSlice';
import { toggleAmbientMode } from '../../store/settingsSlice';

// Shown in the "Keyboard shortcuts" dialog.
export const SHORTCUT_GROUPS = [
  {
    title: 'General',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Open the command palette' },
      { keys: ['/'], label: 'Search' },
      { keys: ['?'], label: 'Show keyboard shortcuts' },
    ],
  },
  {
    title: 'Playback',
    items: [
      { keys: ['K'], alt: ['Space'], label: 'Play / pause' },
      { keys: ['J'], alt: ['L'], label: 'Back / forward 10 seconds' },
      { keys: ['←'], alt: ['→'], label: 'Back / forward 5 seconds' },
      { keys: ['0'], alt: ['9'], label: 'Jump to 0% – 90% of the video' },
      { keys: ['Shift', ','], alt: ['Shift', '.'], label: 'Slower / faster playback' },
      { keys: ['M'], label: 'Mute / unmute' },
      { keys: ['F'], label: 'Fullscreen' },
      { keys: ['I'], label: 'Mini player / back to the video' },
      { keys: ['A'], label: 'Ambient mode on / off' },
    ],
  },
];

const isTyping = (el) =>
  !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

const formatOffset = (seconds) => `${seconds > 0 ? '+' : '−'}${Math.abs(seconds)}s`;

const KeyboardShortcuts = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const overlay = useSelector((state) => state.ui.overlay);
  const ambientMode = useSelector((state) => state.settings.ambientMode);
  const { videoId, isPlaying } = useSelector((state) => state.player);
  const { videoBoxRef, flash, getTime, getDuration, getYoutube, seekTo } = usePlayer();

  useEffect(() => {
    const seekBy = (delta) => {
      seekTo(getTime() + delta);
      flash(formatOffset(delta));
    };

    const changeRate = (direction) => {
      const yt = getYoutube();
      if (!yt?.getPlaybackRate) return;
      const rates = yt.getAvailablePlaybackRates?.() || [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
      const index = rates.indexOf(yt.getPlaybackRate());
      const next = rates[Math.max(0, Math.min(rates.length - 1, index + direction))];
      yt.setPlaybackRate(next);
      flash(`${next}x`);
    };

    const toggleMute = () => {
      const yt = getYoutube();
      if (!yt?.isMuted) return;
      if (yt.isMuted()) {
        yt.unMute();
        flash('Unmuted');
      } else {
        yt.mute();
        flash('Muted');
      }
    };

    const toggleFullscreen = () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else videoBoxRef.current?.requestFullscreen?.();
    };

    const onKeyDown = (e) => {
      if (e.defaultPrevented) return;
      const key = e.key;

      if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(overlay === 'palette' ? closeOverlay() : openOverlay('palette'));
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || overlay || isTyping(e.target)) return;

      if (key === '/') {
        e.preventDefault();
        document.querySelector('.search-bar input')?.focus();
        return;
      }
      if (key === '?') {
        dispatch(openOverlay('shortcuts'));
        return;
      }
      if (!videoId) return;

      // Space on a focused button should press that button, not pause the video.
      if (key === ' ' && e.target.closest?.('button, a, [role="button"]')) return;

      const watchHref = `/video/${videoId}`;
      const handled = () => e.preventDefault();

      switch (key.length === 1 ? key.toLowerCase() : key) {
        case 'k':
        case ' ':
          handled();
          dispatch(setPlaying(!isPlaying));
          flash(isPlaying ? 'Paused' : 'Playing');
          break;
        case 'j':
          seekBy(-10);
          break;
        case 'l':
          seekBy(10);
          break;
        case 'ArrowLeft':
          handled();
          seekBy(-5);
          break;
        case 'ArrowRight':
          handled();
          seekBy(5);
          break;
        case '<':
          changeRate(-1);
          break;
        case '>':
          changeRate(1);
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'a':
          dispatch(toggleAmbientMode());
          flash(ambientMode ? 'Ambient mode off' : 'Ambient mode on');
          break;
        case 'i':
          // Back to where you came from (or home, if the video was opened directly).
          if (pathname === watchHref) navigate(window.history.state?.idx > 0 ? -1 : '/');
          else navigate(watchHref);
          break;
        default:
          if (/^[0-9]$/.test(key) && getDuration()) {
            seekTo((getDuration() * Number(key)) / 10);
            flash(`${key}0%`);
          }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [dispatch, navigate, pathname, overlay, ambientMode, videoId, isPlaying, videoBoxRef, flash, getTime, getDuration, getYoutube, seekTo]);

  return null;
};

export default KeyboardShortcuts;
