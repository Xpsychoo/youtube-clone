import reducer, { recordWatch, resumePoint, saveProgress, setReaction, toggleHistoryPaused, toLibraryVideo, watchedFraction } from './librarySlice';

const video = toLibraryVideo({
  videoId: 'abcdefghijk',
  title: 'Video',
  lengthSeconds: '300',
  thumbnails: [{ url: 'https://i.ytimg.com/small.jpg' }, { url: 'https://i.ytimg.com/big.jpg' }],
  author: { title: 'Channel', channelId: 'UC1', avatar: [{ url: '//yt3.ggpht.com/a.jpg' }], stats: { subscribers: 5 } },
  stats: { views: 100 },
});

test('toLibraryVideo keeps only what the cards need', () => {
  expect(video).toEqual({
    videoId: 'abcdefghijk',
    title: 'Video',
    lengthSeconds: 300,
    thumbnails: [{ url: 'https://i.ytimg.com/big.jpg' }],
    author: { title: 'Channel', channelId: 'UC1', avatar: [{ url: 'https://yt3.ggpht.com/a.jpg' }], badges: [] },
  });
});

test('records history and progress', () => {
  let state = reducer(undefined, recordWatch(video));
  state = reducer(state, saveProgress({ videoId: video.videoId, progress: 150.7, duration: 300 }));
  expect(state.history[video.videoId]).toMatchObject({ title: 'Video', progress: 150, duration: 300 });
  expect(watchedFraction(state.history[video.videoId])).toBe(0.5);
});

test('paused history records nothing', () => {
  let state = reducer(undefined, toggleHistoryPaused());
  state = reducer(state, recordWatch(video));
  expect(state.history).toEqual({});
});

test('resumePoint skips barely started and finished videos', () => {
  expect(resumePoint({ progress: 5, duration: 300 })).toBe(0);
  expect(resumePoint({ progress: 125.4, duration: 300 })).toBe(125);
  expect(resumePoint({ progress: 290, duration: 300 })).toBe(0);
  expect(resumePoint(undefined)).toBe(0);
});

test('like and dislike are exclusive', () => {
  let state = reducer(undefined, setReaction({ video, reaction: 'like' }));
  expect(state.liked[video.videoId]).toBeDefined();
  state = reducer(state, setReaction({ video, reaction: 'dislike' }));
  expect(state.liked[video.videoId]).toBeUndefined();
  expect(state.disliked[video.videoId]).toBe(true);
});
