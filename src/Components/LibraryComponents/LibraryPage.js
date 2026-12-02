import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiPause, FiPlay, FiSearch, FiTrash2 } from 'react-icons/fi';
import { MdHistory, MdOutlineThumbUp } from 'react-icons/md';

import './LibraryPage.scss';
import Videocard from '../CommonComponents/Videocard';
import { EmptyState } from '../CommonComponents/StateViews';
import { clearHistory, removeFromHistory, setReaction, toggleHistoryPaused } from '../../store/librarySlice';
import { useDocumentTitle } from '../../Utils/hooks';

const DAY_MS = 24 * 60 * 60 * 1000;

const dayLabel = (timestamp) => {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  if (timestamp >= startOfToday) return 'Today';
  if (timestamp >= startOfToday - DAY_MS) return 'Yesterday';
  if (timestamp >= startOfToday - 6 * DAY_MS) return new Date(timestamp).toLocaleDateString('en', { weekday: 'long' });
  return new Date(timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
};

const groupByDay = (entries, key) =>
  entries.reduce((groups, entry) => {
    const label = dayLabel(entry[key]);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(entry);
    else groups.push({ label, items: [entry] });
    return groups;
  }, []);

const PAGES = {
  history: {
    title: 'Watch history',
    icon: <MdHistory />,
    select: (library) => library.history,
    timeKey: 'watchedAt',
    empty: 'Videos you watch will show up here.',
  },
  liked: {
    title: 'Liked videos',
    icon: <MdOutlineThumbUp />,
    select: (library) => library.liked,
    timeKey: 'likedAt',
    empty: 'Like a video and it will show up here.',
  },
};

const LibraryPage = ({ kind }) => {
  const page = PAGES[kind];
  const dispatch = useDispatch();
  const items = useSelector((state) => page.select(state.library));
  const isPaused = useSelector((state) => state.library.isHistoryPaused);
  const [filter, setFilter] = useState('');
  useDocumentTitle(page.title);

  const groups = useMemo(() => {
    const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
    const entries = Object.values(items)
      .filter((video) => {
        const text = `${video.title} ${video.author?.title || ''}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .sort((a, b) => b[page.timeKey] - a[page.timeKey]);
    return groupByDay(entries, page.timeKey);
  }, [items, filter, page.timeKey]);

  const total = Object.keys(items).length;

  const remove = (video) =>
    dispatch(kind === 'history' ? removeFromHistory(video.videoId) : setReaction({ video, reaction: null }));

  const clearAll = () => {
    if (window.confirm('Clear your whole watch history? This also resets the progress bars.')) dispatch(clearHistory());
  };

  return (
    <div className="library-page">
      <div className="library-page__main">
        <h1 className="library-page__title">{page.title}</h1>

        {total === 0 && <EmptyState title={`No ${kind === 'history' ? 'history' : 'liked videos'} yet`} message={page.empty} icon={page.icon} />}

        {groups.map((group) => (
          <section key={group.label} className="library-page__group">
            <h2>{group.label}</h2>
            {group.items.map((video) => (
              <Videocard key={video.videoId} data={{ type: 'video', video }} variant="list" onRemove={() => remove(video)} />
            ))}
          </section>
        ))}

        {total > 0 && groups.length === 0 && (
          <EmptyState title="No matches" message={`Nothing in your ${kind === 'history' ? 'history' : 'liked videos'} matches "${filter}".`} icon={<FiSearch />} />
        )}
      </div>

      {total > 0 || kind === 'history' ? (
        <aside className="library-page__side">
          {total > 0 && (
            <label className="library-page__search">
              <FiSearch />
              <input
                type="search"
                placeholder={`Search ${kind === 'history' ? 'watch history' : 'liked videos'}`}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </label>
          )}
          {kind === 'history' && (
            <>
              <button className="library-page__action" onClick={clearAll} disabled={!total}>
                <FiTrash2 /> Clear all watch history
              </button>
              <button className="library-page__action" onClick={() => dispatch(toggleHistoryPaused())}>
                {isPaused ? <><FiPlay /> Turn on watch history</> : <><FiPause /> Pause watch history</>}
              </button>
              {isPaused && <p className="library-page__note">Watch history is paused. New videos and progress won't be saved.</p>}
            </>
          )}
        </aside>
      ) : null}
    </div>
  );
};

export default LibraryPage;
