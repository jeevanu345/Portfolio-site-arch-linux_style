import Reader from './reader';
import React, { useEffect, useRef, useState } from 'react';
import { Grid2X2, ArrowLeft, ArrowRight, Home, RotateCw, Search, Plus, Mic, Sparkles, Newspaper, BookOpen, FolderOpen } from 'lucide-react';
import { frameUrl, searchTerm, startSearch, searchSource, sources, withSource } from '../../lib/chrome.mjs';

const shortcuts = 'chrome://shortcuts';
const displayAddress = page => page ? searchTerm(page) || page : 'https://www.google.com';

export function Chrome({ openApp }) {
    const [entries, setEntries] = useState([null]);
    const [index, setIndex] = useState(0);
    const page = entries[index];
    const term = searchTerm(page);
    const [selected, setSelected] = useState('google');
    const cache = useRef(new Map());
    const source = term ? searchSource(page) : page === shortcuts ? selected : 'google';
    const frame = frameUrl(page);
    const isGoogle = new URL(frame).origin === 'https://www.google.com';
    const title = !page ? 'Google' : page === shortcuts ? 'Shortcuts' : term || new URL(page).hostname;
    const [address, setAddress] = useState(displayAddress(page));
    const [version, setVersion] = useState(0);
    const [navigated, setNavigated] = useState(false);
    const loaded = useRef(false);

    function show(position, url) {
        setIndex(position);
        setAddress(displayAddress(url));
        loaded.current = false;
        setNavigated(false);
        setVersion(n => n + 1);
    }

    function visit(url) {
        if (url) cache.current.delete(url);
        if (page === url) return show(index, page);
        setEntries([...entries.slice(0, index + 1), url]);
        show(index + 1, url);
    }

    function submit(event, input) {
        event.preventDefault();
        if (input.trim()) visit(startSearch(input, source));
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
                <button type="button" aria-label="Back" disabled={!index && !navigated}
                    onClick={() => navigated ? show(index, page) : show(index - 1, entries[index - 1])}>
                    <ArrowLeft size={17} />
                </button>
                <button type="button" aria-label="Forward" disabled={index === entries.length - 1}
                    onClick={() => show(index + 1, entries[index + 1])}>
                    <ArrowRight size={17} />
                </button>
                <button type="button" aria-label="Refresh browser" onClick={() => visit(page)}>
                    <RotateCw size={17} />
                </button>
                <button type="button" aria-label="Browser home" onClick={() => visit(null)}>
                    <Home size={17} />
                </button>
                <input
                    aria-label="Website address"
                    placeholder={`Search ${sources[source]} or type a URL`}
                    onChange={(e) => setAddress(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    value={address}
                    spellCheck={false}
                    autoComplete="off"
                />
                <button type="button" aria-label="Search shortcuts" title="Search shortcuts"
                    onClick={() => visit(shortcuts)}>
                    <Grid2X2 size={17} />
                </button>
            </form>
            {page === shortcuts ? (
                <StartPage visit={visit} openApp={openApp} source={source} select={setSelected} />
            ) : term && source !== 'google' ? (
                <Reader key={version} term={term} visit={visit} source={source}
                    cache={cache.current} page={page}
                    selectSource={next => {
                        if (next !== source) visit(withSource(page, next));
                    }} />
            ) : (
                <iframe
                    id="chrome-screen"
                    key={version}
                    src={frame}
                    sandbox={isGoogle ? 'allow-scripts allow-forms allow-same-origin' : 'allow-scripts allow-forms'}
                    referrerPolicy="no-referrer"
                    onLoad={() => {
                        if (loaded.current) setNavigated(true);
                        loaded.current = true;
                    }}
                    title={isGoogle ? 'Google Search' : 'Chrome website'}
                />
            )}
        </div>
    );
}

function StartPage({ visit, openApp, source, select }) {
    const [query, setQuery] = useState('');
    const [message, setMessage] = useState('');
    const input = useRef(null);
    const file = useRef(null);
    const speech = useRef(null);
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    useEffect(() => () => speech.current?.abort(), []);

    function dictate() {
        if (speech.current) return speech.current.stop();
        const mic = new Recognition();
        mic.onresult = event => setQuery(event.results[0][0].transcript);
        mic.onerror = () => setMessage('Voice input unavailable. Type your search instead.');
        mic.onend = () => {
            speech.current = null;
            setMessage(text => text === 'Listening…' ? '' : text);
        };
        speech.current = mic;
        setMessage('Listening…');
        mic.start();
    }

    async function readText(event) {
        const selected = event.target.files[0];
        event.target.value = '';
        if (!selected) return;
        try {
            const text = (await selected.slice(0, 1024).text()).trim().split(/\r?\n/)[0];
            setQuery(text.slice(0, 256));
            setMessage('First line imported locally. Review it before searching.');
            input.current.focus();
        } catch {
            setMessage('Unable to read the text file.');
        }
    }

    return (
        <section className="new-tab">
            <img className="google-mark" alt="Google" width="272" height="92"
                referrerPolicy="no-referrer"
                src="https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png" />
            <form role="search" onSubmit={event => {
                event.preventDefault();
                if (query.trim()) visit(startSearch(query, source));
                else input.current.focus();
            }}>
                <button type="button" title="Import first line of a text file" aria-label="Import search text" onClick={() => file.current.click()}>
                    <Plus size={20} />
                </button>
                <input ref={file} hidden type="file" accept=".txt,.md" onChange={readText} />
                <input type="search" ref={input} aria-label={`Search ${sources[source]}`}
                    placeholder={source === 'wiki' ? 'Search or type a URL' : `Search ${sources[source]}`}
                    autoComplete="off" maxLength={256} value={query}
                    onChange={event => { setQuery(event.target.value); setMessage(''); }} />
                {Recognition && <button type="button" aria-label="Voice search" onClick={dictate}><Mic size={19} /></button>}
                <button type="submit" aria-label="Search"><Search size={19} /></button>
                <button type="button" className="ai-mode" title="Open Sequoia AI" onClick={() => openApp('sequoia')}>
                    <Sparkles size={17} /> AI Mode
                </button>
            </form>
            <div className="search-actions">
                <button aria-pressed={source === 'google'} onClick={() => { select('google'); input.current.focus(); }}>
                    <Search size={16} /> Google
                </button>
                <button aria-pressed={source === 'wiki'} onClick={() => { select('wiki'); input.current.focus(); }}>
                    <BookOpen size={16} /> Wikipedia
                </button>
                <button aria-pressed={source === 'news'} onClick={() => { select('news'); input.current.focus(); }}>
                    <Newspaper size={16} /> Google News
                </button>
                <button onClick={() => openApp('projects')}><FolderOpen size={16} /> Projects</button>
            </div>
            {message && <small role="status">{message}</small>}
        </section>
    );
}
export default Chrome;
export const displayChrome = Chrome;
