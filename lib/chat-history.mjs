const historyKey = 'portfolio-sequoia-v2';
export const maxLength = 4000;
export const maxMessages = 20;

export function retireSavedChat() {
    try { localStorage.removeItem(historyKey); } catch { /* Storage blocked. */ }
}

export function readHistory() {
    retireSavedChat();
    try {
        const messages = JSON.parse(sessionStorage.getItem(historyKey) || '[]');
        if (Array.isArray(messages) && messages.length <= maxMessages && messages.every(message =>
            ['user', 'assistant'].includes(message?.role) &&
            typeof message.content === 'string' && message.content.trim() && message.content.length <= maxLength
        )) return messages;
    } catch { /* Ignore corrupt or unavailable storage. */ }
    return [];
}

export function saveHistory(messages) {
    try {
        if (messages.length) sessionStorage.setItem(historyKey, JSON.stringify(messages));
        else sessionStorage.removeItem(historyKey);
        return true;
    } catch {
        return false;
    }
}
