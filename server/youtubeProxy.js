// Shared by the Vercel function, the Netlify function and the local dev server.
// The API key only ever lives on the server, never in the browser bundle.
const BASE_URL = 'https://youtube138.p.rapidapi.com';
const ALLOWED_PATHS = [
    'search/',
    'auto-complete/',
    'video/details/',
    'video/related-contents/',
    'video/comments/',
    'channel/details/',
    'channel/videos/',
    'playlist/details/',
    'playlist/videos/',
];

// Successful responses are cached by the hosting CDN (Vercel / Netlify) for a while, so popular
// pages don't use up the RapidAPI quota. Comments change more often, so they expire sooner.
const cacheHeaders = (path, status) => {
    if (status !== 200) return { 'Cache-Control': 'no-store' };
    const seconds = path === 'video/comments/' ? 120 : 600;
    return { 'Cache-Control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=3600` };
};

const fetchFromYoutube = async (query = {}) => {
    const result = await requestYoutube(query);
    return { ...result, headers: cacheHeaders(query.path, result.status) };
};

const requestYoutube = async (query = {}) => {
    const { path, ...params } = query;

    if (!ALLOWED_PATHS.includes(path)) {
        return { status: 400, body: { error: 'Invalid path' } };
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
        return { status: 500, body: { error: 'YOUTUBE_API_KEY is not set' } };
    }

    const search = new URLSearchParams({ hl: 'en', gl: 'US', ...params });
    try {
        const response = await fetch(`${BASE_URL}/${path}?${search}`, {
            headers: {
                'x-rapidapi-key': apiKey,
                'x-rapidapi-host': 'youtube138.p.rapidapi.com',
            },
        });
        // Some endpoints fail with an empty HTML body instead of JSON, so don't assume JSON.
        const text = await response.text();
        try {
            return { status: response.status, body: JSON.parse(text) };
        } catch {
            return {
                status: response.ok ? 502 : response.status,
                body: { error: `YouTube API returned an unexpected response (${response.status})` },
            };
        }
    } catch (error) {
        return { status: 502, body: { error: 'Failed to reach YouTube API' } };
    }
};

module.exports = { fetchFromYoutube };
