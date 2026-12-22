// Null represents the built-in New Tab page, never a saved browsing session.
export function navigate(value) {
    const text = value.trim();
    if (!text) return null;
    if (
        /^(?:https?:\/\/|(?:[\w-]+\.)+[a-z]{2,}(?:[/:?#]|$))/i.test(text) &&
        !/\s/.test(text)
    ) {
        try {
            const url = new URL(
                /^https?:\/\//i.test(text) ? text : 'https://' + text,
            );
            if (
                /^(www\.)?googlechrome\.com$/.test(url.hostname) ||
                (/^(www\.)?google\.com$/.test(url.hostname) &&
                    ['/', '/webhp'].includes(url.pathname))
            )
                return null;
            if (!url.username && !url.password) return url.href;
        } catch {
            // Mistyped hostnames can still be searched.
        }
    }
    return 'https://www.google.com/search?q=' + encodeURIComponent(text);
}

export function searchTerm(page) {
    if (!page) return null;
    const url = new URL(page);
    return /^(www\.)?google\.com$/.test(url.hostname) && url.pathname === '/search'
        ? url.searchParams.get('q')?.trim() || null
        : null;
}

export const sources = { google: 'Google', wiki: 'Wikipedia', news: 'Google News' };

export function searchSource(page) {
    const params = new URL(page).searchParams;
    if (params.get('tbm') === 'nws') return 'news';
    return params.get('reader') === 'wiki' ? 'wiki' : 'google';
}

export function withSource(page, source) {
    const url = new URL(page);
    url.searchParams.delete('tbm');
    url.searchParams.delete('reader');
    if (source === 'news') url.searchParams.set('tbm', 'nws');
    if (source === 'wiki') url.searchParams.set('reader', 'wiki');
    return url.href;
}

export function startSearch(value, source) {
    const page = navigate(value);
    // Respect the source of explicit Google search links.
    if (!searchTerm(page) || /^https?:\/\//i.test(value.trim()) ||
        /^(www\.)?google\.com\//i.test(value.trim())) return page;
    return withSource(page, source);
}

// Use the same Google-hosted entry point as the original desktop.
export function frameUrl(page) {
    if (!page) return 'https://www.google.com/webhp?igu=1';
    if (!searchTerm(page)) return page;
    const url = new URL('https://www.google.com/search?igu=1');
    url.searchParams.set('q', searchTerm(page));
    return url.href;
}
