import Reader from './reader';
import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Home, RotateCw, Search } from 'lucide-react';
import { searchTerm, navigate } from '../../lib/chrome.mjs';

export function Chrome() {
    const [entries, setEntries] = useState([null]);
    const [index, setIndex] = useState(0);
    const page = entries[index];
    const term = searchTerm(page);
    const news = term && new URL(page).searchParams.get('tbm') === 'nws';
    const title = !page ? 'New Tab' : term || new URL(page).hostname;
    const [address, setAddress] = useState('');
    const [query, setQuery] = useState('');
    const [version, setVersion] = useState(0);
    const [loading, setLoading] = useState(false);

    function show(position, url) {
        setIndex(position);
        setAddress(searchTerm(url) || url || '');
        setQuery('');
        setLoading(Boolean(url));
        setVersion(n => n + 1);
    }

    function visit(url) {
        if (page === url) return show(index, page);
        setEntries([...entries.slice(0, index + 1), url]);
        show(index + 1, url);
    }

    function submit(event, input) {
        event.preventDefault();
        if (input.trim()) visit(navigate(input));
    }

    return (
        <div className="arch-app-external chrome">
            <div className="chrome-tabs">
                <div className="chrome-tab" aria-live="polite">
                    <img src="/themes/Yaru/apps/chrome.png" alt="" width="16" />
                    <span>{title}</span>
                </div>
            </div>
            <form className="omnibox" onSubmit={event => submit(event, address)}>
                <button type="button" aria-label="Back" disabled={!index}
                    onClick={() => show(index - 1, entries[index - 1])}>
                    <ArrowLeft size={17} />
                </button>
                <button type="button" aria-label="Forward" disabled={index === entries.length - 1}
                    onClick={() => show(index + 1, entries[index + 1])}>
                    <ArrowRight size={17} />
                </button>
                <button type="button" aria-label="Refresh browser" onClick={() => show(index, page)}>
                    <RotateCw size={17} />
                </button>
                <button type="button" aria-label="Browser home" onClick={() => visit(null)}>
                    <Home size={17} />
                </button>
                <input
                    aria-label="Website address"
                    placeholder="Search Wikipedia or type a URL"
                    onChange={(e) => setAddress(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    value={address}
                    spellCheck={false}
                    autoComplete="off"
                />
            </form>
            {term ? (
                <Reader key={version} term={term} visit={visit} news={news}
                    selectNews={next => {
                        if (next === news) return;
                        const url = new URL(page);
                        if (next) url.searchParams.set('tbm', 'nws');
                        else url.searchParams.delete('tbm');
                        visit(url.href);
                    }} />
            ) : page ? (
                <>
                    <div className="chrome-notice" role="status">
                        {loading ? 'Loading…' : 'If this site blocks embedding, use Back to return to results.'}
                    </div>
                    <iframe
                        key={version}
                        src={page}
                        sandbox="allow-scripts allow-forms"
                        referrerPolicy="no-referrer"
                        onLoad={() => setLoading(false)}
                        title="Chrome website"
                    />
                </>
            ) : (
                <section className="new-tab">
                    <h2 aria-label="Search">
                        {Array.from('Search', (letter, i) => (
                            <span
                                aria-hidden
                                key={i}
                                style={{
                                    color: [
                                        '#4285f4',
                                        '#ea4335',
                                        '#fbbc05',
                                        '#4285f4',
                                        '#34a853',
                                        '#ea4335',
                                    ][i],
                                }}
                            >
                                {letter}
                            </span>
                        ))}
                    </h2>
                    <form
                        role="search"
                        onSubmit={(event) => submit(event, query)}
                    >
                        <button type="submit" aria-label="Search">
                            <Search size={20} />
                        </button>
                        <input
                            type="search"
                            aria-label="Search Wikipedia"
                            placeholder="Search Wikipedia or type a URL"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </form>
                    <small>Wikipedia · Google News personal reader</small>
                </section>
            )}
        </div>
    );
}
export default Chrome;
export const displayChrome = () => <Chrome />;
