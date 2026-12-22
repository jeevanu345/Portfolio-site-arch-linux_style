// Only relay the requested personal feed. No shared index, storage or arbitrary URLs.
module.exports = async function reader(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    const { q, source } = req.query;
    if (req.method !== 'GET' || typeof q !== 'string' || !q.trim() || q.length > 256 ||
        !['wiki', 'news'].includes(source)) return res.status(400).end();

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
