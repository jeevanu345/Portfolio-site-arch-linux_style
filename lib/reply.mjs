// Splits a reply into words with a start time each. A long reply takes no longer
// than a short one: all of it has started within 1.4 seconds.
export function replyParts(text) {
    const parts = text.split(/(\s+)/).filter(Boolean);
    const words = parts.filter((part) => part.trim()).length;
    const step = Math.min(35, 1400 / Math.max(words, 1));
    let order = 0;
    return parts.map((part) => {
        if (!part.trim()) return { part };
        const delay = Math.round(order++ * step);
        return { part, delay, last: order === words };
    });
}
