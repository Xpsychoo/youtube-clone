// Timestamps ("1:02:03"), YouTube `t=` values ("90", "1m30s") and description chapters.

const TIMESTAMP = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/;

// "4:05" -> 245, "1:02:03" -> 3723. Returns null for anything that isn't a valid timestamp.
export const parseTimestamp = (text) => {
  const match = String(text).trim().match(TIMESTAMP);
  if (!match) return null;
  const [, h, m, s] = match.map(Number);
  if (s > 59 || (match[1] != null && m > 59)) return null;
  return (h || 0) * 3600 + m * 60 + s;
};

// YouTube's `t` parameter: "90", "90s", "1m30s", "1h2m3s", or a timestamp.
export const parseTimeParam = (value) => {
  if (value == null || value === '') return null;
  const text = String(value).trim();
  if (/^\d+s?$/.test(text)) return parseInt(text, 10);
  const units = text.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (units && (units[1] || units[2] || units[3])) {
    return (Number(units[1]) || 0) * 3600 + (Number(units[2]) || 0) * 60 + (Number(units[3]) || 0);
  }
  return parseTimestamp(text);
};

// Matches a timestamp at the start or the end of a description line, YouTube-style:
// "0:00 Intro", "(1:23) - Setup", "Setup - 1:23"
const LEADING = /^[\s\-–—•*·▶►]*[([]?((?:\d{1,2}:)?\d{1,2}:\d{2})[)\]]?[\s\-–—:|.)]*(.+?)\s*$/;
const TRAILING = /^[\s\-–—•*·▶►]*(.+?)[\s\-–—:|(]*[([]?((?:\d{1,2}:)?\d{1,2}:\d{2})[)\]]?\s*$/;

const parseChapterLine = (line) => {
  let match = line.match(LEADING);
  if (match) {
    const start = parseTimestamp(match[1]);
    if (start != null && match[2]) return { start, title: match[2] };
  }
  match = line.match(TRAILING);
  if (match) {
    const start = parseTimestamp(match[2]);
    if (start != null && match[1]) return { start, title: match[1] };
  }
  return null;
};

// Chapters follow YouTube's rules: a block of lines that starts at 0:00, has at least three
// entries and goes forward in time. Returns [{ start, end, title }] or [] when there are none.
export const parseChapters = (description = '', duration = 0) => {
  let block = [];
  const blocks = [];

  description.split('\n').forEach((line) => {
    if (!line.trim()) return; // blank lines don't break a block
    const chapter = parseChapterLine(line);
    const last = block[block.length - 1];
    if (chapter && (last ? chapter.start > last.start : chapter.start === 0)) {
      block.push(chapter);
    } else {
      if (block.length) blocks.push(block);
      block = chapter && chapter.start === 0 ? [chapter] : [];
    }
  });
  if (block.length) blocks.push(block);

  const chapters = blocks.find((b) => b.length >= 3) || [];
  const total = Number(duration) || 0;
  return chapters
    .filter((chapter) => !total || chapter.start < total)
    .map((chapter, i, list) => ({
      ...chapter,
      title: chapter.title.trim(),
      end: list[i + 1]?.start ?? (total || chapter.start),
    }));
};

export const currentChapterIndex = (chapters, time) => {
  for (let i = chapters.length - 1; i >= 0; i -= 1) {
    if (time >= chapters[i].start) return i;
  }
  return -1;
};

// Pulls the video id (and start time) out of a YouTube link, or returns null.
export const parseYoutubeUrl = (href) => {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^(www|m|music)\./, '');
    let id = null;
    if (host === 'youtu.be') id = url.pathname.slice(1);
    else if (host === 'youtube.com' && url.pathname === '/watch') id = url.searchParams.get('v');
    else if (host === 'youtube.com') id = url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    return { videoId: id, start: parseTimeParam(url.searchParams.get('t')) };
  } catch (e) {
    return null;
  }
};
