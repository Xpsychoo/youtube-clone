import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import { usePlayer } from '../Player/PlayerContext';
import { parseTimestamp, parseYoutubeUrl } from '../../Utils/time';

const TOKEN = /(https?:\/\/[^\s]+|\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b)/g;

// Plain text with clickable parts:
// - links (YouTube video links open inside the app)
// - timestamps like 4:05, which seek the player when `videoId` is the video that's playing
const RichText = ({ text = '', videoId }) => {
  const playingId = useSelector((state) => state.player.videoId);
  const { playAt } = usePlayer();
  const canSeek = !!videoId && videoId === playingId;

  return text.split(TOKEN).map((part, i) => {
    if (i % 2 === 0) return part;

    if (/^https?:/.test(part)) {
      const youtube = parseYoutubeUrl(part);
      if (youtube) {
        if (canSeek && youtube.videoId === videoId && youtube.start != null) {
          return <TimeLink key={i} seconds={youtube.start} label={part} onSeek={playAt} />;
        }
        const to = `/video/${youtube.videoId}${youtube.start ? `?t=${youtube.start}` : ''}`;
        return <Link key={i} to={to} onClick={(e) => e.stopPropagation()}>{part}</Link>;
      }
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
          {part}
        </a>
      );
    }

    const seconds = parseTimestamp(part);
    return canSeek && seconds != null ? <TimeLink key={i} seconds={seconds} label={part} onSeek={playAt} /> : part;
  });
};

const TimeLink = ({ seconds, label, onSeek }) => (
  <button
    type="button"
    className="timestamp-link"
    onClick={(e) => {
      e.stopPropagation();
      onSeek(seconds);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }}
  >
    {label}
  </button>
);

export default RichText;
