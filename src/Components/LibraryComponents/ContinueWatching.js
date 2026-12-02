import React from 'react';
import { Link } from 'react-router-dom';
import { shallowEqual, useSelector } from 'react-redux';

import './LibraryPage.scss';
import Videocard from '../CommonComponents/Videocard';
import { watchedFraction } from '../../store/librarySlice';

const MAX_ITEMS = 8;

// Videos started but not finished, most recent first.
const selectInProgress = (state) =>
  Object.values(state.library.history)
    .filter((entry) => {
      const fraction = watchedFraction(entry);
      return fraction > 0.02 && fraction < 0.95;
    })
    .sort((a, b) => b.watchedAt - a.watchedAt)
    .slice(0, MAX_ITEMS);

const ContinueWatching = () => {
  const videos = useSelector(selectInProgress, shallowEqual);
  if (!videos.length) return null;

  return (
    <section className="shelf">
      <div className="shelf__head">
        <h2>Continue watching</h2>
        <Link to="/history" className="pill-btn">View all</Link>
      </div>
      <div className="shelf__row">
        {videos.map((video) => (
          <Videocard key={video.videoId} data={{ type: 'video', video }} />
        ))}
      </div>
    </section>
  );
};

export default ContinueWatching;
