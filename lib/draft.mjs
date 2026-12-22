export function draftFields(values) {
    return Object.fromEntries(['name', 'email', 'subject', 'message'].map(key =>
        [key, typeof values?.[key] === 'string' ? values[key] : '']
    ));
}
