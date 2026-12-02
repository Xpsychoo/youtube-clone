import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player/youtube';
import { FiMaximize2, FiPause, FiPlay, FiX } from 'react-icons/fi';

import './GlobalPlayer.scss';
import { usePlayer } from './PlayerContext';
import { closePlayer, setPlaying, setTime } from '../../store/playerSlice';
import { saveProgress } from '../../store/librarySlice';

const SAVE_EVERY_MS = 5000;

// Tracks where the watch page's placeholder sits in the document, so the player can be
// laid over it. The player is never moved in the DOM; moving an iframe would reload it.
const useSlotRect = (el) => {
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    if (!el) {
      setRect(null);
      return undefined;
    }
    const update = () => {
      const r = el.getBoundingClientRect();
      setRect((prev) => {
        const next = { top: r.top + window.scrollY, left: r.left + window.scrollX, width: r.width, height: r.height };
        const same = prev && Object.keys(next).every((key) => Math.abs(prev[key] - next[key]) < 0.5);
        return same ? prev : next;
      });
    };
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(el);
    observer?.observe(document.body);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [el]);

  return rect;
};

const GlobalPlayer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { videoId, startAt, isPlaying } = useSelector((state) => state.player);
  const entry = useSelector((state) => (videoId ? state.library.history[videoId] : null));
  const { playerRef, videoBoxRef, slot, osd, clearOsd, getDuration, getTime } = usePlayer();
  const lastSaved = useRef(0);

  // On any watch page the player docks into that page's slot; everywhere else it's a mini player.
  const isDocked = pathname.startsWith('/video/') && !!slot;
  const rect = useSlotRect(isDocked ? slot : null);

  useEffect(() => {
    if (!osd) return undefined;
    const timer = setTimeout(clearOsd, 900);
    return () => clearTimeout(timer);
  }, [osd, clearOsd]);

  if (!videoId) return null;

  const persist = (progress = getTime()) => {
    lastSaved.current = Date.now();
    dispatch(saveProgress({ videoId, progress, duration: getDuration() }));
  };

  const handleProgress = ({ playedSeconds }) => {
    dispatch(setTime({ currentTime: playedSeconds }));
    if (Date.now() - lastSaved.current > SAVE_EVERY_MS) persist(playedSeconds);
  };

  const close = () => {
    persist();
    dispatch(closePlayer());
  };

  const watchHref = `/video/${videoId}`;
  const style = isDocked
    ? rect
      ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
      : { visibility: 'hidden' }
    : undefined;

  return (
    <div className={`global-player ${isDocked ? 'is-docked' : 'is-mini'}`} style={style}>
      <div className="global-player__video" ref={videoBoxRef}>
        <ReactPlayer
          ref={playerRef}
          url={`https://www.youtube.com/watch?v=${videoId}${startAt ? `&t=${startAt}s` : ''}`}
          playing={isPlaying}
          controls
          width="100%"
          height="100%"
          progressInterval={1000}
          onPlay={() => dispatch(setPlaying(true))}
          onPause={() => {
            dispatch(setPlaying(false));
            persist();
          }}
          onEnded={() => {
            dispatch(setPlaying(false));
            persist(getDuration());
          }}
          onDuration={(duration) => dispatch(setTime({ duration }))}
          onProgress={handleProgress}
        />
        {osd && (
          <div key={osd.id} className="player-osd" role="status">
            {osd.icon}
            {osd.text && <span>{osd.text}</span>}
          </div>
        )}
      </div>

      {!isDocked && (
        <div className="mini-player__bar">
          <Link to={watchHref} className="mini-player__text">
            <span className="mini-player__title">{entry?.title || 'Now playing'}</span>
            {entry?.author?.title && <span className="mini-player__channel">{entry.author.title}</span>}
          </Link>
          <button
            className="icon-btn icon-btn--sm"
            onClick={() => dispatch(setPlaying(!isPlaying))}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            title={isPlaying ? 'Pause (k)' : 'Play (k)'}
          >
            {isPlaying ? <FiPause /> : <FiPlay />}
          </button>
          <button className="icon-btn icon-btn--sm" onClick={() => navigate(watchHref)} aria-label="Expand" title="Expand (i)">
            <FiMaximize2 />
          </button>
          <button className="icon-btn icon-btn--sm" onClick={close} aria-label="Close player" title="Close">
            <FiX />
          </button>
        </div>
      )}
    </div>
  );
};

export default GlobalPlayer;
