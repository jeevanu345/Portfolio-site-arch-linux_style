export function initialApp(search, apps) {
    const id = new URLSearchParams(search).get('app');
    return apps.some(app => app.id === id && !app.disabled && !app.isExternalApp) ? id : null;
}

export function initialSession(search, read) {
    const app = new URLSearchParams(search).get('app');
    if (app === 'vscode') return 'desktop';
    if (read('shut-down') === 'true') return 'off';
    if (read('screen-locked') === 'true') return 'locked';
    return app ? 'desktop' : 'splash';
}

// All stages use the same deadline, even if the tab is suspended mid-boot.
export function bootStep(elapsed) {
    if (elapsed < 2600) return { phase: 'splash', remaining: 2600 - elapsed };
    if (elapsed < 3950) return { phase: 'login', remaining: 3950 - elapsed };
    if (elapsed < 5000) return { phase: 'reveal', remaining: 5000 - elapsed };
    return { phase: 'desktop', remaining: 0 };
}
