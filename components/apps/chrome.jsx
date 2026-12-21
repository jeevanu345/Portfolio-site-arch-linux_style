import React, { useState } from 'react';
import { ArrowUpRight, Home, RotateCw, Search } from 'lucide-react';
import { navigate } from '../../lib/chrome.mjs';

export function Chrome() {
    const [page, setPage] = useState(null);
    const [address, setAddress] = useState('');
    const [query, setQuery] = useState('');
    const [version, setVersion] = useState(0);

    function home() {
        setPage(null);
        setQuery('');
        setAddress('');
    }

    function visit(event, input) {
        event.preventDefault();
        const url = navigate(input);
        if (!url) return home();
        if (url.startsWith('https://www.google.com/search?')) {
            window.open(url, '_blank', 'noopener,noreferrer');
            return;
        }
        setAddress(url);
        setPage(url);
        setVersion((n) => n + 1);
    }

    return (
        <div className="arch-app-external chrome">
            <form
                className="omnibox"
                onSubmit={(event) => visit(event, address)}
            >
                <button
                    type="button"
                    aria-label="Refresh browser"
                    onClick={() => (page ? setVersion((n) => n + 1) : home())}
                >
                    <RotateCw size={17} />
                </button>
                <button type="button" aria-label="Browser home" onClick={home}>
                    <Home size={17} />
                </button>
                <input
                    aria-label="Website address"
                    placeholder="Search Google or type a URL"
                    onChange={(e) => setAddress(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    value={address}
                    spellCheck={false}
                    autoComplete="off"
                />
                {page && (
                    <a
                        aria-label="Open original in new tab"
                        href={page}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <ArrowUpRight size={18} />
                    </a>
                )}
            </form>
            {page ? (
                <iframe
                    key={version}
                    src={page}
                    sandbox="allow-scripts allow-forms"
                    referrerPolicy="no-referrer"
                    title="Chrome website"
                />
            ) : (
                <section className="new-tab">
                    <h2 aria-label="Google">
                        {Array.from('Google', (letter, i) => (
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
                        onSubmit={(event) => visit(event, query)}
                    >
                        <button type="submit" aria-label="Search">
                            <Search size={20} />
                        </button>
                        <input
                            type="search"
                            aria-label="Search Google"
                            placeholder="Search Google or type a URL"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </form>
                </section>
            )}
        </div>
    );
}
export default Chrome;
export const displayChrome = () => <Chrome />;
