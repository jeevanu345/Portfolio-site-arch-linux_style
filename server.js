const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const chatOrigin = process.env.PORTFOLIO_CHAT_ORIGIN || 'https://jeevanu.com';

app.get('/api/reader', require('./api/reader'));

app.post('/api/chat', express.json({ limit: '400kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        const upstream = await fetch(new URL('/api/chat', chatOrigin), {
            method: 'POST',
            signal: AbortSignal.timeout(40000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body),
        });
        if (upstream.status === 429) res.setHeader('Retry-After', upstream.headers.get('Retry-After') || '60');
        res.status(upstream.status).type('json').send(await upstream.text());
    } catch {
        res.status(502).json({ message: 'Chat is temporarily unavailable' });
    }
});

app.use(express.static(path.join(__dirname, 'dist')));
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
