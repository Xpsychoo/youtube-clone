import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdVerified } from 'react-icons/md';
import { FiX } from 'react-icons/fi';

// Styles
import './Videocard.scss';
import Avatar from './Avatar';
import { formatCount, formatDuration, isVerified, pickImage } from '../../Utils/format';
import { watchedFraction } from '../../store/librarySlice';

export const ChannelName = ({ author, withAvatar = false }) => {
  if (!author?.title) return null;

  const content = (
    <>
      {withAvatar && <Avatar src={pickImage(author.avatar)} name={author.title} size={24} />}
      <span>{author.title}</span>
      {isVerified(author.badges) && <MdVerified className="verified-icon" title="Verified" />}
    </>
  );

  return author.channelId ? (
    <Link to={`/channel/${author.channelId}`} className="channel-name">{content}</Link>
  ) : (
    <span className="channel-name">{content}</span>
  );
};

const videoMeta = (video) => {
  const { stats = {} } = video;
  const views = stats.views != null
    ? `${formatCount(stats.views)} views`
    : stats.viewers != null ? `${formatCount(stats.viewers)} watching` : '';
  return [views, video.publishedTimeText].filter(Boolean).join(' • ');
};

// variant: 'grid' (home, channel), 'list' (search results), 'compact' (related, playlist)
// onRemove: shows a remove button (history, liked videos)
const Videocard = ({ data, variant = 'grid', index, onRemove }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const watched = useSelector((state) => watchedFraction(state.library.history[data?.video?.videoId]));

  const video = data?.video;
  if (!video?.videoId) return null;

  const href = `/video/${video.videoId}`;
  const fallbackThumb = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
  const thumb = (!thumbFailed && pickImage(video.thumbnails)) || fallbackThumb;
  const preview = isHovered && !previewFailed && variant !== 'compact' ? pickImage(video.movingThumbnails) : null;
  const duration = formatDuration(video.lengthSeconds);
  const meta = videoMeta(video);
  const author = video.author;

  return (
    <article
      className={`video-card video-card--${variant}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {index != null && <span className="video-card__index">{index}</span>}

      <Link to={href} className="video-card__thumb" aria-label={video.title}>
        <img
          src={preview || thumb}
          alt=""
          loading="lazy"
          onError={() => (preview ? setPreviewFailed(true) : setThumbFailed(true))}
        />
        {video.isLiveNow ? (
          <span className="badge badge--live">● LIVE</span>
        ) : (
          duration && <span className="badge">{duration}</span>
        )}
        {watched > 0.02 && (
          <span className="video-card__progress" aria-label={`${Math.round(watched * 100)}% watched`}>
            <span style={{ width: `${watched * 100}%` }} />
          </span>
        )}
      </Link>

      <div className="video-card__body">
        {variant === 'grid' && author?.title && (
          author.channelId ? (
            <Link to={`/channel/${author.channelId}`} className="video-card__avatar">
              <Avatar src={pickImage(author.avatar)} name={author.title} size={36} />
            </Link>
          ) : (
            <Avatar src={pickImage(author.avatar)} name={author.title} size={36} />
          )
        )}

        <div className="video-card__text">
          <Link to={href} className="video-card__title" title={video.title}>{video.title}</Link>
          {variant === 'list' ? (
            <>
              {meta && <div className="video-card__meta">{meta}</div>}
              <ChannelName author={author} withAvatar />
              {video.descriptionSnippet && <p className="video-card__snippet">{video.descriptionSnippet}</p>}
            </>
          ) : (
            <>
              <ChannelName author={author} />
              {meta && <div className="video-card__meta">{meta}</div>}
            </>
          )}
        </div>
      </div>

      {onRemove && (
        <button className="icon-btn icon-btn--sm video-card__remove" onClick={onRemove} aria-label="Remove" title="Remove">
          <FiX />
        </button>
      )}
    </article>
  );
};

export default Videocard;
