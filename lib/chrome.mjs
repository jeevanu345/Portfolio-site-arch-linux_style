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
