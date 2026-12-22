// The key is only used by the server. Never forward provider headers or metadata.
function organicResults(payload) {
    if (!Array.isArray(payload?.organic)) throw new Error('Missing search results');
    const seen = new Set();
    const results = [];
    for (const item of payload.organic) {
        if (typeof item?.title !== 'string' || !item.title.trim()) continue;
        let url;
        try {
            url = new URL(item.link);
        } catch {
            continue;
        }
        if (!['https:', 'http:'].includes(url.protocol) ||
            url.username || url.password || seen.has(url.href)) continue;
        seen.add(url.href);
        results.push({
            title: item.title.trim(),
            url: url.href,
            detail: typeof item.snippet === 'string' ? item.snippet : '',
        });
        if (results.length === 10) break;
    }
    return results;
}

// Short, per-instance burst guard for a public portfolio with a finite API quota.
const clients = new Map();
function allowSearch(req) {
    const now = Date.now();
    for (const [key, entry] of clients) if (now >= entry.until) clients.delete(key);
    const ip = req.headers['x-real-ip'] || req.socket?.remoteAddress || 'local';
    if (!clients.has(ip)) {
        if (clients.size >= 512) return false;
        clients.set(ip, { until: now + 60000, count: 0 });
    }
    return ++clients.get(ip).count <= 12;
}

async function googleSearch(req, res, key) {
    if (!key) return res.status(503).end();
    if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end();
    if (!allowSearch(req)) return res.status(429).end();
    const response = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: { 'X-API-KEY': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: req.query.q.trim(), num: 10, hl: 'en' }),
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return res.status(response.status === 429 ? 429 : 502).end();
    return res.status(200).json({ results: organicResults(await response.json()) });
}

module.exports = { googleSearch, organicResults };
