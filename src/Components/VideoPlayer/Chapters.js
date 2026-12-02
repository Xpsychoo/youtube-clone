import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { FiChevronRight } from 'react-icons/fi';

import { usePlayer } from '../Player/PlayerContext';
import { formatDuration } from '../../Utils/format';
import { currentChapterIndex } from '../../Utils/time';

// Playback time for this video, or null when another video (or none) is playing.
const useVideoTime = (videoId) =>
  useSelector((state) => (state.player.videoId === videoId ? state.player.currentTime : null));

const formatStart = (seconds) => formatDuration(seconds) || '0:00';

// Segmented progress bar under the player: one segment per chapter, click to jump.
export const ChapterBar = ({ videoId, chapters }) => {
  const time = useVideoTime(videoId) ?? 0;
  const { playAt } = usePlayer();
  const active = currentChapterIndex(chapters, time);
  const current = chapters[active];

  return (
    <div className="chapter-bar">
      <div className="chapter-bar__track">
        {chapters.map((chapter, i) => {
          const length = Math.max(1, chapter.end - chapter.start);
          const fill = Math.min(1, Math.max(0, (time - chapter.start) / length));
          return (
            <button
              key={chapter.start}
              className={`chapter-bar__segment ${i === active ? 'is-active' : ''}`}
              style={{ flexGrow: length }}
              onClick={() => playAt(chapter.start)}
              aria-label={`${chapter.title} (${formatStart(chapter.start)})`}
            >
              <span className="chapter-bar__fill" style={{ transform: `scaleX(${fill})` }} />
              <span className="chapter-bar__tooltip">
                <strong>{formatStart(chapter.start)}</strong> {chapter.title}
              </span>
            </button>
          );
        })}
      </div>
      {current && (
        <div className="chapter-bar__current">
          <span>•</span> {current.title} <FiChevronRight />
        </div>
      )}
    </div>
  );
};

// Scrollable chapter cards below the description.
export const ChapterList = ({ videoId, chapters }) => {
  const time = useVideoTime(videoId);
  const { playAt } = usePlayer();
  const active = time == null ? -1 : currentChapterIndex(chapters, time);
  const listRef = useRef(null);

  // Keep the current chapter in view as the video plays.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active];
    if (!item) return;
    const left = Math.max(0, item.offsetLeft - 16); // the list is the items' offsetParent
    if (left < list.scrollLeft || left + item.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <section className="chapter-list">
      <h3 className="chapter-list__title">Chapters</h3>
      <ol className="chapter-list__items" ref={listRef}>
        {chapters.map((chapter, i) => (
          <li key={chapter.start}>
            <button
              className={`chapter-card ${i === active ? 'is-active' : ''}`}
              onClick={() => {
                playAt(chapter.start);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="chapter-card__time">{formatStart(chapter.start)}</span>
              <span className="chapter-card__title">{chapter.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
};
