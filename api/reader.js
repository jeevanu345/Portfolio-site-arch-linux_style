const { googleSearch } = require('../lib/google');
module.exports = async function reader(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    const key = process.env.SERPER_API_KEY?.trim();
    if (req.method === 'GET' && req.query.capabilities === '1') {
        return res.status(200).json({ google: Boolean(key) });
    }
    const { q, source } = req.query;
    if (req.method !== 'GET' || typeof q !== 'string' || !q.trim() || q.length > 256 ||
        !['google', 'wiki', 'news'].includes(source)) return res.status(400).end();

    if (source === 'google') {
        try {
            return await googleSearch(req, res, key);
        } catch {
            return res.status(502).end();
        }
    }
    const news = source === 'news';
    const url = new URL(news
        ? 'https://news.google.com/rss/search?hl=en-US&gl=US&ceid=US:en'
        : 'https://en.wikipedia.org/w/rest.php/v1/search/page?limit=10');
    url.searchParams.set('q', q);
    try {
        const upstream = await fetch(url, {
            headers: { 'User-Agent': 'JeevanPortfolioReader/1.0 (https://jeevanu.com)' },
            signal: AbortSignal.timeout(7000),
        });
        if (!upstream.ok) return res.status(502).end();
        const body = await upstream.text();
        // Return only data, never a third-party document on the portfolio origin.
        res.status(200).json(news ? { feed: body } : JSON.parse(body));
    } catch {
        res.status(502).end();
    }
};
