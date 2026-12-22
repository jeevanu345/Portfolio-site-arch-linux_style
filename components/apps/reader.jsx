import React, { useEffect, useState } from 'react';

function articles({ pages }) {
    return pages.map(item => ({
        title: item.title,
        url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(item.key),
        detail: new DOMParser().parseFromString(item.excerpt || '', 'text/html').body.textContent,
    }));
}

function headlines({ feed }) {
    const doc = new DOMParser().parseFromString(feed, 'application/xml');
    if (!doc.querySelector('rss channel')) throw new Error('Invalid feed');
    return Array.from(doc.querySelectorAll('item')).slice(0, 15).map(item => ({
        title: item.querySelector('title')?.textContent,
        url: item.querySelector('link')?.textContent,
        detail: item.querySelector('pubDate')?.textContent,
    })).filter(item => item.title && item.url?.startsWith('https://news.google.com/'));
}

export default function Reader({ term, visit, news, selectNews }) {
    const [results, setResults] = useState(null);
    const [attempt, retry] = useState(0);
    const source = news ? 'Google News' : 'Wikipedia';
    useEffect(() => {
        if (term.length > 256) return;
        const controller = new AbortController();
        const params = new URLSearchParams({ q: term, source: news ? 'news' : 'wiki' });
        fetch('/api/reader?' + params, { signal: controller.signal, cache: 'no-store' })
            .then(response => response.json())
            .then(news ? headlines : articles)
            .then(setResults)
            .catch(() => { if (!controller.signal.aborted) setResults(false); });
        return () => controller.abort();
    }, [term, news, attempt]);

    return (
        <section className="reader" aria-label="Search results">
            <h2>{term}</h2>
            <div className="reader-sources">
                <button aria-pressed={!news} onClick={() => selectNews(false)}>Wikipedia</button>
                <button aria-pressed={news} onClick={() => selectNews(true)}>Google News</button>
            </div>
            <div role="status">
                {term.length > 256 ? 'Try a shorter search.' :
                    results === null ? 'Loading ' + source + '…' :
                    results === false ? <>{source} is unavailable. <button onClick={() => {
                        setResults(null);
                        retry(n => n + 1);
                    }}>Retry</button></> :
                    !results.length ? 'No matches. Try another term or source.' : null}
            </div>
            {results && results.map(item => (
                <article key={item.url}>
                    <button onClick={() => visit(item.url)}>{item.title}</button>
                    <p>{item.detail}</p>
                </article>
            ))}
        </section>
    );
}
