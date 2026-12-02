import React, { useEffect, useLayoutEffect, useMemo } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { useParams, useSearchParams } from 'react-router-dom';

// Styles
import './VideoPlayer.scss';
import VideoInfo from './VideoInfo';
import Comments from './Comments';
import { ChapterBar } from './Chapters';
import AmbientGlow from './AmbientGlow';
import Videocard from '../CommonComponents/Videocard';
import { usePlayer } from '../Player/PlayerContext';
import { LinesSkeleton, VideoListSkeleton } from '../CommonComponents/Skeletons';
import { ErrorState, LoadMore } from '../CommonComponents/StateViews';
import { loadVideo } from '../../store/playerSlice';
import { recordWatch, resumePoint, toLibraryVideo } from '../../store/librarySlice';
import { formatDuration } from '../../Utils/format';
import { parseChapters, parseTimeParam } from '../../Utils/time';
import { useApi, useDocumentTitle, usePaginatedApi } from '../../Utils/hooks';

const VideoPlayer = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const requestedStart = parseTimeParam(searchParams.get('t'));
  const dispatch = useDispatch();
  const store = useStore();
  const { setSlot, playAt, flash } = usePlayer();

  const { data: video, loading, error, retry } = useApi(`video/details/?id=${id}`);
  const related = usePaginatedApi(`video/related-contents/?id=${id}`);
  useDocumentTitle(video?.title);

  // Hand this video to the global player. A layout effect, so the player swaps videos
  // before paint instead of flashing the previous one.
  useLayoutEffect(() => {
    const { player, library } = store.getState();
    if (player.videoId === id) {
      // Already playing (e.g. expanded from the mini player): keep going, unless a time was asked for.
      if (requestedStart != null) playAt(requestedStart);
      return;
    }
    const resume = requestedStart == null ? resumePoint(library.history[id]) : 0;
    dispatch(loadVideo({ videoId: id, startAt: requestedStart ?? resume }));
    if (resume) flash(`Resuming from ${formatDuration(resume)}`);
  }, [id, requestedStart, store, dispatch, playAt, flash]);

  useEffect(() => {
    if (video?.title) dispatch(recordWatch(toLibraryVideo({ ...video, videoId: id })));
  }, [video, id, dispatch]);

  const chapters = useMemo(
    () => parseChapters(video?.description, video?.lengthSeconds),
    [video?.description, video?.lengthSeconds]
  );

  // The related-contents endpoint often comes back empty, so fall back to searching by the title.
  const isVideo = (item) => item?.type === 'video' && item.video?.videoId && item.video.videoId !== id;
  const relatedEmpty = !related.loading && !related.error && !related.items.some(isVideo);
  const fallback = usePaginatedApi(
    relatedEmpty && video?.title ? `search/?q=${encodeURIComponent(video.title)}` : null
  );
  const recommended = relatedEmpty && video?.title ? fallback : related;
  const relatedVideos = recommended.items.filter(isVideo);

  return (
    <div className="watch-page">
      <div className="watch-page__primary">
        <div className="watch-player-wrap">
          <AmbientGlow videoId={id} duration={Number(video?.lengthSeconds) || 0} />
          {/* The global player is laid over this placeholder (see GlobalPlayer). */}
          <div className="watch-player" ref={setSlot} />
        </div>
        {chapters.length > 0 && <ChapterBar videoId={id} chapters={chapters} />}
        {loading && <LinesSkeleton widths={['80%', '35%', '100%']} />}
        {error && <ErrorState error={error} onRetry={retry} compact />}
        {video && <VideoInfo video={{ ...video, videoId: id }} chapters={chapters} />}
      </div>

      <aside className="watch-page__secondary">
        {relatedVideos.map((item, ind) => (
          <Videocard key={`${item.video.videoId}-${ind}`} data={item} variant="compact" />
        ))}
        {recommended.loading && <VideoListSkeleton count={relatedVideos.length ? 3 : 10} variant="compact" />}
        {recommended.error && !relatedVideos.length ? (
          <ErrorState error={recommended.error} onRetry={recommended.retry} compact />
        ) : (
          relatedVideos.length > 0 && (
            <LoadMore
              auto={false}
              hasMore={recommended.hasMore}
              loading={recommended.loading}
              error={recommended.error}
              onLoadMore={recommended.loadMore}
              onRetry={recommended.retry}
            />
          )
        )}
      </aside>

      <section className="watch-page__comments">
        <Comments videoId={id} total={video?.stats?.comments} />
      </section>
    </div>
  );
};

export default VideoPlayer;
