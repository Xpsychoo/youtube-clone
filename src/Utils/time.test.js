import { currentChapterIndex, parseChapters, parseTimeParam, parseTimestamp, parseYoutubeUrl } from './time';

test('parseTimestamp', () => {
  expect(parseTimestamp('0:00')).toBe(0);
  expect(parseTimestamp('4:05')).toBe(245);
  expect(parseTimestamp('1:02:03')).toBe(3723);
  expect(parseTimestamp('4:75')).toBeNull();
  expect(parseTimestamp('1:75:00')).toBeNull();
  expect(parseTimestamp('hello')).toBeNull();
});

test('parseTimeParam', () => {
  expect(parseTimeParam('90')).toBe(90);
  expect(parseTimeParam('90s')).toBe(90);
  expect(parseTimeParam('1m30s')).toBe(90);
  expect(parseTimeParam('1h2m3s')).toBe(3723);
  expect(parseTimeParam('2:30')).toBe(150);
  expect(parseTimeParam(null)).toBeNull();
  expect(parseTimeParam('abc')).toBeNull();
});

test('parseChapters reads a YouTube-style chapter list', () => {
  const description = [
    'My video about things.',
    'Check out 3:20 for the good part.',
    '',
    'Chapters:',
    '0:00 Intro',
    '(1:15) - Setting up',
    '',
    '4:30 | The main event',
    'Wrap up - 10:02',
    '',
    'Follow me https://example.com',
  ].join('\n');

  expect(parseChapters(description, 700)).toEqual([
    { start: 0, end: 75, title: 'Intro' },
    { start: 75, end: 270, title: 'Setting up' },
    { start: 270, end: 602, title: 'The main event' },
    { start: 602, end: 700, title: 'Wrap up' },
  ]);
});

test('parseChapters ignores lists that are too short or do not start at 0:00', () => {
  expect(parseChapters('0:00 Intro\n1:00 End', 100)).toEqual([]);
  expect(parseChapters('0:30 A\n1:00 B\n2:00 C', 300)).toEqual([]);
  expect(parseChapters('', 300)).toEqual([]);
  expect(parseChapters(undefined, 300)).toEqual([]);
});

test('currentChapterIndex', () => {
  const chapters = [{ start: 0 }, { start: 60 }, { start: 120 }];
  expect(currentChapterIndex(chapters, 0)).toBe(0);
  expect(currentChapterIndex(chapters, 61)).toBe(1);
  expect(currentChapterIndex(chapters, 500)).toBe(2);
});

test('parseYoutubeUrl', () => {
  expect(parseYoutubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42')).toEqual({ videoId: 'dQw4w9WgXcQ', start: 42 });
  expect(parseYoutubeUrl('https://youtu.be/dQw4w9WgXcQ')).toEqual({ videoId: 'dQw4w9WgXcQ', start: null });
  expect(parseYoutubeUrl('https://m.youtube.com/shorts/dQw4w9WgXcQ').videoId).toBe('dQw4w9WgXcQ');
  expect(parseYoutubeUrl('https://www.youtube.com/@somechannel')).toBeNull();
  expect(parseYoutubeUrl('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
});
