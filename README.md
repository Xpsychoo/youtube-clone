# YouTube Clone

A YouTube-style video app built with React. Search and watch videos, browse channels and playlists, and keep your own history, likes and subscriptions, all without an account.

## Features

- **Home feed, search, channels and playlists** with infinite scroll, skeleton loaders, hover previews and search autocomplete
- **Persistent mini player**: start a video, keep browsing, and it continues in a floating player (no reload when you go back)
- **Watch history**: resume where you left off, red progress bars on thumbnails, a "Continue watching" row, and a searchable history page you can pause or clear
- **Clickable timestamps and chapters**: `4:05` in descriptions and comments seeks the video. Description chapters get a segmented progress bar and chapter cards. YouTube links open inside the app.
- **Keyboard shortcuts**: `K`/`Space`, `J`/`L`, arrow keys, `0`–`9`, `M`, `F`, `Shift+<`/`Shift+>`, `I` for the mini player and `A` for ambient mode. Press `?` to see them all.
- **Command palette** (`Ctrl`/`⌘` + `K`): jump to pages, categories, recent videos, subscriptions or chapters, control playback, copy a link at the current time, switch theme
- **Likes and subscriptions** saved in the browser, with a Liked videos page and subscriptions in the sidebar
- **Ambient mode**: a soft glow in the video's colours behind the player. It crossfades between YouTube's still frames as the video plays; toggle it with `A` or from the palette.
- Light and dark themes, responsive down to phone width

## Tech

React 18, React Router 6, Redux Toolkit with redux-persist, react-player, Sass. Data comes from the [YouTube138 API on RapidAPI](https://rapidapi.com/Glavier/api/youtube138).

## Getting started

1. Subscribe to the YouTube138 API on RapidAPI and copy your key.
2. Create a `.env` file in the project root:

   ```
   YOUTUBE_API_KEY=your-rapidapi-key
   ```

3. Install and run:

   ```
   npm install
   npm start
   ```

The browser never sees the key. Requests go to `/api/youtube`, a small proxy in [server/youtubeProxy.js](server/youtubeProxy.js) that adds it on the server:

| Where | How `/api/youtube` is served |
| --- | --- |
| `npm start` | [src/setupProxy.js](src/setupProxy.js) |
| Vercel | [api/youtube.js](api/youtube.js) |
| Netlify | [netlify/functions/youtube.js](netlify/functions/youtube.js) via [netlify.toml](netlify.toml) |

When you deploy, set `YOUTUBE_API_KEY` in the hosting dashboard. Successful responses are cached at the CDN for up to 10 minutes (2 minutes for comments) to save RapidAPI quota.

## Scripts

- `npm start`: dev server on http://localhost:3000
- `npm test`: unit tests (timestamp and chapter parsing, library state, app smoke tests)
- `npm run build`: production build

## Project layout

```
src/
  Components/
    Player/            global player, player context, keyboard shortcuts
    CommandPalette/    Ctrl+K palette and shortcuts dialog
    VideoPlayer/       watch page: info, chapters, comments
    LibraryComponents/ history, liked videos, "Continue watching"
    ...                home, search, channel, playlist, shared components
  store/               Redux Toolkit slices: ui, player, library
  Utils/               API client, hooks, formatting, time/chapter parsing
server/                API proxy shared by every host
```
