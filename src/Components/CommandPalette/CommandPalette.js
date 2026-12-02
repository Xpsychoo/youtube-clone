import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiCommand, FiCopy, FiHome, FiMoon, FiPause, FiPlay, FiRotateCcw, FiSearch, FiSidebar, FiSun, FiX } from 'react-icons/fi';
import { MdBlurOn, MdHistory, MdKeyboard, MdOutlineBookmarks, MdOutlineThumbUp, MdPictureInPictureAlt } from 'react-icons/md';

import './CommandPalette.scss';
import Avatar from '../CommonComponents/Avatar';
import { usePlayer } from '../Player/PlayerContext';
import { closePlayer, setPlaying } from '../../store/playerSlice';
import { closeOverlay, openOverlay, setDrawer, setSelectedCategory, toggleSidebar } from '../../store/uiSlice';
import { toggleAmbientMode } from '../../store/settingsSlice';
import { categories } from '../../Utils/categories';
import { formatDuration, pickImage } from '../../Utils/format';
import { parseChapters } from '../../Utils/time';
import { useApi, useSidebarMode, useTheme } from '../../Utils/hooks';

const MAX_PER_GROUP = 6;

const matches = (command, words) => {
  const text = `${command.label} ${command.hint || ''} ${command.keywords || ''}`.toLowerCase();
  return words.every((word) => text.includes(word));
};

const Kbd = ({ keys }) => (
  <span className="palette__keys">
    {keys.map((key) => <kbd key={key}>{key}</kbd>)}
  </span>
);

const CommandPalette = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [theme, toggleTheme] = useTheme();
  const sidebarMode = useSidebarMode();
  const { videoId, isPlaying } = useSelector((state) => state.player);
  const history = useSelector((state) => state.library.history);
  const subscriptions = useSelector((state) => state.library.subscriptions);
  const ambientMode = useSelector((state) => state.settings.ambientMode);
  const { getTime, playAt } = usePlayer();

  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  // Already cached from the watch page, so this costs no extra request.
  const { data: video } = useApi(videoId ? `video/details/?id=${videoId}` : null);
  const chapters = useMemo(
    () => parseChapters(video?.description, video?.lengthSeconds),
    [video?.description, video?.lengthSeconds]
  );

  const close = () => dispatch(closeOverlay());

  const groups = useMemo(() => {
    const go = (to) => () => navigate(to);
    const nowPlaying = videoId ? history[videoId]?.title || 'the current video' : null;

    const all = [
      {
        title: 'Player',
        items: videoId
          ? [
              { id: 'play', label: isPlaying ? 'Pause' : 'Play', hint: nowPlaying, icon: isPlaying ? <FiPause /> : <FiPlay />, keys: ['K'], run: () => dispatch(setPlaying(!isPlaying)) },
              { id: 'open-video', label: 'Go to the playing video', hint: nowPlaying, icon: <MdPictureInPictureAlt />, keys: ['I'], run: go(`/video/${videoId}`) },
              { id: 'restart', label: 'Restart video', icon: <FiRotateCcw />, run: () => playAt(0) },
              {
                id: 'copy-time',
                label: 'Copy link at current time',
                icon: <FiCopy />,
                run: () => {
                  const t = Math.floor(getTime());
                  navigator.clipboard?.writeText(`${window.location.origin}/video/${videoId}${t ? `?t=${t}` : ''}`);
                },
              },
              { id: 'close-player', label: 'Close player', icon: <FiX />, run: () => dispatch(closePlayer()) },
            ]
          : [],
      },
      {
        title: 'Chapters',
        items: chapters.map((chapter) => ({
          id: `chapter-${chapter.start}`,
          label: chapter.title,
          hint: formatDuration(chapter.start) || '0:00',
          keywords: 'chapter jump',
          icon: <MdOutlineBookmarks />,
          run: () => playAt(chapter.start),
        })),
      },
      {
        title: 'Go to',
        items: [
          { id: 'home', label: 'Home', icon: <FiHome />, run: () => { dispatch(setSelectedCategory('New')); navigate('/'); } },
          { id: 'history', label: 'History', keywords: 'watch history', icon: <MdHistory />, run: go('/history') },
          { id: 'liked', label: 'Liked videos', icon: <MdOutlineThumbUp />, run: go('/liked') },
          ...categories
            .filter((item) => item.type === 'category')
            .map((item) => ({
              id: `category-${item.name}`,
              label: item.name,
              keywords: 'explore category browse',
              icon: item.icon,
              run: () => { dispatch(setSelectedCategory(item.name)); navigate('/'); },
            })),
        ],
      },
      {
        title: 'Actions',
        items: [
          { id: 'theme', label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', keywords: 'theme dark light mode', icon: theme === 'dark' ? <FiSun /> : <FiMoon />, run: toggleTheme },
          { id: 'ambient', label: ambientMode ? 'Turn off ambient mode' : 'Turn on ambient mode', keywords: 'ambient glow lighting', icon: <MdBlurOn />, keys: ['A'], run: () => dispatch(toggleAmbientMode()) },
          { id: 'sidebar', label: 'Toggle sidebar', keywords: 'menu', icon: <FiSidebar />, run: () => dispatch(sidebarMode === 'overlay' ? setDrawer(true) : toggleSidebar()) },
          { id: 'shortcuts', label: 'Keyboard shortcuts', keywords: 'keys help', icon: <MdKeyboard />, keys: ['?'], run: () => dispatch(openOverlay('shortcuts')), keepOpen: true },
        ],
      },
      {
        title: 'Recently watched',
        items: Object.values(history)
          .sort((a, b) => b.watchedAt - a.watchedAt)
          .map((entry) => ({
            id: `video-${entry.videoId}`,
            label: entry.title,
            hint: entry.author?.title,
            icon: <img className="palette__thumb" src={pickImage(entry.thumbnails) || `https://i.ytimg.com/vi/${entry.videoId}/default.jpg`} alt="" />,
            run: go(`/video/${entry.videoId}`),
          })),
      },
      {
        title: 'Subscriptions',
        items: subscriptions
          .filter((sub) => sub.title)
          .map((sub) => ({
            id: `channel-${sub.channelId}`,
            label: sub.title,
            keywords: 'channel subscription',
            icon: <Avatar src={sub.avatar} name={sub.title} size={20} />,
            run: go(`/channel/${sub.channelId}`),
          })),
      },
    ];

    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = all
      .map((group) => ({
        ...group,
        items: (words.length ? group.items.filter((item) => matches(item, words)) : group.items).slice(
          0,
          // With no query, keep the list short: everything but the long lists.
          words.length || !['Recently watched', 'Subscriptions', 'Chapters'].includes(group.title) ? MAX_PER_GROUP : 3
        ),
      }))
      .filter((group) => group.items.length);

    if (query.trim()) {
      filtered.push({
        title: 'Search',
        items: [{ id: 'search', label: `Search YouTube for "${query.trim()}"`, icon: <FiSearch />, run: go(`/search/${encodeURIComponent(query.trim())}`) }],
      });
    }
    return filtered;
  }, [query, videoId, isPlaying, history, subscriptions, ambientMode, chapters, theme, sidebarMode, dispatch, navigate, toggleTheme, getTime, playAt]);

  const flat = groups.flatMap((group) => group.items);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (command) => {
    if (!command) return;
    if (!command.keepOpen) close();
    command.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % Math.max(flat.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(flat[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };

  let index = -1;
  return (
    <div className="overlay-backdrop" onMouseDown={close}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette__input">
          <FiCommand />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a command, a video or a channel…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={flat[active] ? `palette-${flat[active].id}` : undefined}
          />
          <kbd>Esc</kbd>
        </div>

        <div className="palette__list" id="palette-list" role="listbox" ref={listRef}>
          {groups.map((group) => (
            <div key={group.title} role="group" aria-label={group.title}>
              <div className="palette__group">{group.title}</div>
              {group.items.map((item) => {
                index += 1;
                const i = index;
                return (
                  <div
                    key={item.id}
                    id={`palette-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    className={`palette__item ${i === active ? 'is-active' : ''}`}
                    onMouseMove={() => i !== active && setActive(i)}
                    onClick={() => run(item)}
                  >
                    <span className="palette__icon">{item.icon}</span>
                    <span className="palette__label">{item.label}</span>
                    {item.hint && <span className="palette__hint">{item.hint}</span>}
                    {item.keys && <Kbd keys={item.keys} />}
                  </div>
                );
              })}
            </div>
          ))}
          {!flat.length && <div className="palette__empty">Type something to search YouTube.</div>}
        </div>

        <div className="palette__footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span>
          <span><kbd>Enter</kbd> to select</span>
          <span><kbd>Ctrl</kbd><kbd>K</kbd> to toggle</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
