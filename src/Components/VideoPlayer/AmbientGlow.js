import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// A soft, blurred glow behind the player in the video's own colours.
//
// The video plays in YouTube's cross-origin iframe, so its pixels can't be read. Instead this uses
// stills YouTube publishes for every video: the thumbnail, plus frames at ~25%, 50% and 75%
// (hq1-3.jpg). The glow crossfades between them as playback moves through the video.
const frameUrls = (videoId) => [
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  `https://i.ytimg.com/vi/${videoId}/hq1.jpg`,
  `https://i.ytimg.com/vi/${videoId}/hq2.jpg`,
  `https://i.ytimg.com/vi/${videoId}/hq3.jpg`,
];

const AmbientGlow = ({ videoId, duration }) => {
  const enabled = useSelector((state) => state.settings.ambientMode);
  const fraction = useSelector(({ player }) => {
    const total = player.duration || duration;
    return player.videoId === videoId && total ? player.currentTime / total : 0;
  });
  const [failed, setFailed] = useState([]);

  useEffect(() => setFailed([]), [videoId]);

  if (!enabled) return null;

  const urls = frameUrls(videoId);
  // Frame i covers the stretch from i/4 of the video; fall back to an earlier frame if one is missing.
  let active = Math.min(urls.length - 1, Math.max(0, Math.floor(fraction * urls.length)));
  while (active > 0 && failed.includes(active)) active -= 1;

  return (
    <div className="ambient-glow" aria-hidden="true">
      {urls.map((url, i) =>
        failed.includes(i) ? null : (
          <img
            key={url}
            src={url}
            alt=""
            className={i === active ? 'is-active' : ''}
            onError={() => setFailed((list) => [...list, i])}
          />
        )
      )}
    </div>
  );
};

export default AmbientGlow;
