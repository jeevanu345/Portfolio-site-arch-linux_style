export function initialApp(search, apps) {
    const id = new URLSearchParams(search).get('app');
    return apps.some(app => app.id === id && !app.disabled && !app.isExternalApp) ? id : null;
}
