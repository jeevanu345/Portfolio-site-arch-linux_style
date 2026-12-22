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

export function startSearch(value, news) {
    const page = navigate(value);
    if (!news || !searchTerm(page)) return page;
    const url = new URL(page);
    url.searchParams.set('tbm', 'nws');
    return url.href;
}
