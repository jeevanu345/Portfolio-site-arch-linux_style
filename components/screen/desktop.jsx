import React, { Component, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import apps from '../../apps.config';
import ArchApp from '../base/arch_app';
import Window from '../base/window';
import Settings from '../apps/settings';
import Clock from '../util components/clock';
import ReactGA from 'react-ga4';
import { readPreference, wallpapers, writePreference } from '../../lib/preferences';

const applications = new Map(apps.filter(app => !app.url).map(app => [app.id, app]));
const compactQuery = '(max-width: 760px), (max-width: 1100px) and (pointer: coarse)';
const portfolio = 'https://jeevanu.com';
const preferenceKeys = { environment: 'desktopEnvironment', wallpaper: 'bg-image', motion: 'portfolio-motion' };
const defaults = { environment: 'gnome', wallpaper: 'wall-2', motion: 'system' };

function currentApp() {
    const id = new URLSearchParams(location.search).get('app');
    return applications.has(id) ? id : null;
}

function readWorkspace() {
    const active = currentApp();
    const stored = history.state?.portfolioWorkspace;
    if (Array.isArray(stored?.items) && stored.active === active) return stored;
    return { active, items: active ? [{ id: active, minimized: false }] : [] };
}

function readFolders() {
    try {
        const folders = JSON.parse(readPreference('new_folders') || '[]');
        return Array.isArray(folders) ? folders.filter(folder => typeof folder?.name === 'string') : [];
    } catch {
        return [];
    }
}

class AppBoundary extends Component {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() {
        return this.state.failed ? (
            <div className="arch-app-status" role="status">
                <p>This app couldn’t open.</p>
                <button type="button" onClick={this.props.onClose}>Back to desktop</button>
            </div>
        ) : this.props.children;
    }
}

export default function Desktop() {
    const [compact, setCompact] = useState(() => window.matchMedia(compactQuery).matches);
    const [workspace, setWorkspace] = useState(readWorkspace);
    const current = useRef(workspace);
    const pendingBack = useRef(null);
    const [utilities, setUtilities] = useState(false);
    const [folders, setFolders] = useState(readFolders);
    const [demo, setDemo] = useState(null);
    const [preferences, setPreferences] = useState(() => {
        const environment = readPreference(preferenceKeys.environment);
        const wallpaper = readPreference(preferenceKeys.wallpaper);
        return {
            environment: environment === 'kde' ? 'kde' : 'gnome',
            wallpaper: Object.hasOwn(wallpapers, wallpaper) ? wallpaper : defaults.wallpaper,
            motion: readPreference(preferenceKeys.motion) === 'reduced' ? 'reduced' : 'system',
        };
    });
    const launchers = useRef(new Map());
    const returnFocus = useRef(null);
    const launcherTitle = useRef(null);
    const shell = useRef(null);
    const demoDialog = useRef(null);

    useEffect(() => {
        const media = window.matchMedia(compactQuery);
        const update = () => setCompact(media.matches);
        const onBack = () => {
            let next = readWorkspace();
            if (pendingBack.current?.active === next.active) {
                next = pendingBack.current;
                history.replaceState({ ...history.state, portfolioWorkspace: next }, '');
            }
            pendingBack.current = null;
            if (!next.active) returnFocus.current = current.current.active;
            current.current = next;
            setWorkspace(next);
        };
        media.addEventListener('change', update);
        window.addEventListener('popstate', onBack);
        return () => {
            media.removeEventListener('change', update);
            window.removeEventListener('popstate', onBack);
        };
    }, []);

    useEffect(() => {
        if (!compact || !window.visualViewport) return;
        const viewport = window.visualViewport;
        const element = shell.current;
        const update = () => element.style.setProperty('--arch-viewport-height', `${viewport.height}px`);
        update();
        viewport.addEventListener('resize', update);
        return () => {
            viewport.removeEventListener('resize', update);
            element.style.removeProperty('--arch-viewport-height');
        };
    }, [compact]);

    useLayoutEffect(() => {
        if (workspace.active || !returnFocus.current) return;
        const launcher = launchers.current.get(returnFocus.current);
        (launcher?.isConnected && launcher.getClientRects().length ? launcher : launcherTitle.current)?.focus({ preventScroll: true });
        returnFocus.current = null;
    }, [workspace]);

    useEffect(() => {
        if (!demo) return;
        const dialog = demoDialog.current;
        if (!dialog.open) dialog.showModal();
        if (demo !== 'boot') return;
        if (preferences.motion === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setTimeout(() => dialog.close(), 850);
        return () => clearTimeout(timer);
    }, [demo, preferences.motion]);

    function updatePreference(key, value) {
        writePreference(preferenceKeys[key], value);
        setPreferences(previous => ({ ...previous, [key]: value }));
    }

    function resetPreferences() {
        Object.entries(defaults).forEach(([key, value]) => writePreference(preferenceKeys[key], value));
        setPreferences(defaults);
    }

    function saveWorkspace(next, operation) {
        const previousActive = current.current.active;
        current.current = next;
        setWorkspace(next);
        const url = new URL(location.href);
        if (next.active) url.searchParams.set('app', next.active);
        else url.searchParams.delete('app');
        const state = { ...history.state, portfolioWorkspace: next };
        if (operation === 'pushState') state.portfolioPreviousApp = previousActive;
        history[operation](state, '', url);
    }

    function open(id, launcher) {
        const app = applications.get(id);
        if (!app || pendingBack.current) return false;
        if (launcher) launchers.current.set(id, launcher);
        if (current.current.active === id) return true;
        if (ReactGA.isInitialized) ReactGA.event({ category: 'Portfolio', action: 'Open application', label: id });
        const items = current.current.items.filter(item => item.id !== id);
        saveWorkspace({ active: id, items: [...items, { id, minimized: false }] }, 'pushState');
        return true;
    }

    function focusWindow(id) {
        if (current.current.active === id) return;
        const items = current.current.items.filter(item => item.id !== id);
        saveWorkspace({ active: id, items: [...items, { id, minimized: false }] }, 'replaceState');
    }

    function dismiss(id, minimize = false) {
        if (pendingBack.current) return;
        const { active, items } = current.current;
        const nextItems = items.flatMap(item => item.id !== id ? [item] : minimize ? [{ id, minimized: true }] : []);
        const nextActive = active === id
            ? (compact ? null : nextItems.filter(item => !item.minimized).at(-1)?.id || null)
            : active;
        if (!nextActive) returnFocus.current = id;
        const next = { active: nextActive, items: nextItems };
        if (id === active && history.state?.portfolioPreviousApp === nextActive) {
            pendingBack.current = next;
            history.back();
        } else {
            saveWorkspace(next, 'replaceState');
        }
    }

    function addFolder(name) {
        const trimmed = name.trim().slice(0, 50);
        if (!trimmed || folders.some(folder => folder.name === trimmed)) return;
        const next = [...folders, { name: trimmed }];
        setFolders(next);
        writePreference('new_folders', JSON.stringify(next));
    }

    const primary = apps.filter(app => app.primary);
    const auxiliary = apps.filter(app => !app.primary);
    const activeApp = workspace.active && applications.get(workspace.active);

    return (
        <main ref={shell} className="arch-shell" data-environment={preferences.environment} data-motion={preferences.motion}
            style={{
                '--arch-wallpaper': `url("${wallpapers[preferences.wallpaper]}")`,
                '--arch-compact-wallpaper': preferences.wallpaper === 'wall-2' ? 'url("/images/wallpapers/arch-mobile.jpg")' : undefined,
            }}>
            <header className="arch-panel">
                <div className="arch-panel-title"><img src="/themes/Yaru/status/arch_logo.svg" alt="" width="25" height="25" /><span>Jeevan’s desktop</span></div>
                <div className="arch-panel-clock"><Clock /></div>
                <a href={portfolio} onClick={() => {
                    if (ReactGA.isInitialized) ReactGA.event({ category: 'Portfolio', action: 'Return to portfolio' });
                }}>Back to portfolio <span aria-hidden="true">↗</span></a>
            </header>
            <section className="arch-launcher" hidden={compact && !!activeApp} aria-labelledby="arch-heading">
                <div className="arch-launcher-inner">
                    <p className="arch-eyebrow">{preferences.environment === 'kde' ? 'KDE' : 'GNOME'} workspace</p>
                    <h1 id="arch-heading" tabIndex={-1} ref={launcherTitle}>Jeevan U<span>.</span></h1>
                    <p>Explore my projects, profile, or a few Linux desktop demos.</p>
                    <div className="arch-launcher-grid">{primary.map(app => (
                        <ArchApp key={app.id} app={app} onOpen={open} />
                    ))}</div>
                    <button className="arch-more" type="button" aria-expanded={utilities} aria-controls="utilities"
                        onClick={() => setUtilities(!utilities)}>{utilities ? 'Hide apps' : 'All apps'} <span aria-hidden="true">{utilities ? '−' : '+'}</span></button>
                    <div id="utilities" hidden={!utilities}>
                        <div className="arch-launcher-grid">{auxiliary.map(app => <ArchApp key={app.id} app={app} onOpen={open} />)}</div>
                        {!!folders.length && <ul className="arch-folders" aria-label="Desktop folders">{folders.map(folder => <li key={folder.name}>{folder.name}</li>)}</ul>}
                    </div>
                </div>
            </section>
            <div className="arch-workarea">
                {workspace.items.map(({ id, minimized }, layer) => {
                    const app = applications.get(id);
                    if (!app) return null;
                    const active = workspace.active === id;
                    const hidden = minimized || (compact && !active);
                    const shouldMount = !hidden || !app.suspendOnHide;
                    const App = app.Component;
                    return (
                        <Window key={id} app={app} active={active} hidden={hidden} compact={compact} layer={layer}
                            focusWindow={focusWindow} close={dismiss} minimize={item => dismiss(item, true)}>
                            {shouldMount && (
                                <AppBoundary onClose={() => dismiss(id)}>
                                    <Suspense fallback={<p className="arch-app-status" role="status">Opening {app.title}…</p>}>
                                        {App ? <App addFolder={addFolder} openApp={open} closeApp={() => dismiss(id)} active={!hidden} /> : (
                                            <Settings preferences={preferences} update={updatePreference} reset={resetPreferences} onDemo={setDemo} />
                                        )}
                                    </Suspense>
                                </AppBoundary>
                            )}
                        </Window>
                    );
                })}
            </div>
            {!compact && (
                <nav className="arch-dock" aria-label="Desktop apps">
                    {[...new Map([...primary, ...workspace.items.map(item => applications.get(item.id)).filter(Boolean)].map(app => [app.id, app])).values()]
                        .map(app => (
                            <button type="button" key={app.id} className="arch-dock-app" title={app.title}
                                aria-label={app.title} aria-pressed={workspace.active === app.id}
                                onClick={event => open(app.id, event.currentTarget)}>
                                <img src={app.icon} alt="" width="24" height="24" />
                            </button>
                        ))}
                    <button type="button" className="arch-dock-app" aria-label="Toggle all apps" title="All apps" aria-expanded={utilities}
                        onClick={() => { setUtilities(!utilities); launcherTitle.current?.focus({ preventScroll: true }); }}>▦</button>
                </nav>
            )}
            <dialog ref={demoDialog} className="arch-demo" onClose={() => setDemo(null)} aria-labelledby="arch-demo-title">
                {demo && (
                    <>
                        <img src="/themes/Yaru/status/arch_logo.svg" alt="" width="62" height="62" />
                        <h2 id="arch-demo-title">{demo === 'lock' ? 'Desktop locked' : demo === 'shutdown' ? 'Desktop powered off' : 'Arch Linux'}</h2>
                        <button type="button" onClick={() => demoDialog.current.close()}>Return to desktop</button>
                    </>
                )}
            </dialog>
        </main>
    );
}
