// Vercel serverless function: GET /api/youtube?path=search/&q=...
const { fetchFromYoutube } = require('../server/youtubeProxy');

module.exports = async (req, res) => {
    const { status, headers, body } = await fetchFromYoutube(req.query);
    Object.entries(headers).forEach(([name, value]) => res.setHeader(name, value));
    res.status(status).json(body);
};
