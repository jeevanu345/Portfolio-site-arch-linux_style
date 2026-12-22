import React, { useEffect, useState } from 'react';
import { sources } from '../../lib/chrome.mjs';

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

const parse = { wiki: articles, news: headlines };

export default function Reader({ term, visit, source, selectSource, cache, page }) {
    const [results, setResults] = useState(() => cache.get(page) || null);
    const [attempt, retry] = useState(0);
    const [error, setError] = useState('');
    useEffect(() => {
        if (term.length > 256 || cache.has(page)) return;
        const controller = new AbortController();
        const params = new URLSearchParams({ q: term, source });
        async function load() {
            const response = await fetch('/api/reader?' + params, {
                signal: controller.signal, cache: 'no-store',
            });
            if (response.status === 429) return setError('Search limit reached. Try again later.');
            if (!response.ok) throw new Error();
            const items = parse[source](await response.json());
            if (!Array.isArray(items)) throw new Error();
            if (controller.signal.aborted) return;
            // Keep recent results in memory for Back and Forward.
            if (cache.size >= 12) cache.delete(cache.keys().next().value);
            cache.set(page, items);
            setResults(items);
        }
        load().catch(() => {
            if (!controller.signal.aborted) setError(sources[source] + ' is unavailable.');
        });
        return () => controller.abort();
    }, [term, source, attempt, cache, page]);

    return (
        <section className="reader" aria-label="Search results">
            <h2>{term}</h2>
            <div className="reader-sources">
                {Object.entries(sources).map(([id, label]) => (
                    <button key={id} aria-pressed={source === id} onClick={() => selectSource(id)}>
                        {label}
                    </button>
                ))}
            </div>
            <div role="status">
                {term.length > 256 ? 'Try a shorter search.' :
                    error ? <>{error} <button onClick={() => {
                        setError('');
                        retry(n => n + 1);
                    }}>Retry</button></> :
                    !results ? 'Loading ' + sources[source] + '…' :
                    !results.length ? 'No matches. Try another term or source.' : null}
            </div>
            {results?.map(item => (
                <article key={item.url}>
                    <button onClick={() => visit(item.url)}>{item.title}</button>
                    {item.detail && <p>{item.detail}</p>}
                </article>
            ))}
        </section>
    );
}
