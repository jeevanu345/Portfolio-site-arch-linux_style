import React, { useEffect, useState } from 'react';
import ReactGA from 'react-ga4';
import BackgroundImage from '../util components/background-image';
import SideBar from './side_bar';
import KdePanel from './kde_panel';
import Navbar from './navbar';
import Welcome from './welcome';
import apps from '../../apps.config';
import Window from '../base/window';
import ArchApp from '../base/arch_app';
import AllApplications from './all-applications';
import DesktopMenu from '../context menus/desktop-menu';
import DefaultMenu from '../context menus/default';
import { readPreference, writePreference } from '../../lib/preferences';
import { initialApp } from '../../lib/launch.mjs';

function readList(key) {
    try {
        const list = JSON.parse(readPreference(key));
        return Array.isArray(list)
            ? list.filter((item) => typeof item?.id === 'string')
            : [];
    } catch {
        return [];
    }
}

function updateFrequency(id) {
    const entries = readList('frequentApps');
    const frequency =
        (Number(entries.find((item) => item.id === id)?.frequency) || 0) + 1;
    const next = [
        ...entries.filter((item) => item.id !== id),
        { id, frequency },
    ].sort((a, b) => b.frequency - a.frequency);
    writePreference('frequentApps', JSON.stringify(next));
}

// Window order doubles as the focus history. Minimized apps stay mounted.
export default function Desktop({
    bg_image_name,
    changeBackgroundImage,
    desktopEnvironment,
    lockScreen,
    shutDown,
}) {
    const [order, setOrder] = useState(() =>
        [initialApp(location.search, apps)].filter(Boolean),
    );
    const [minimized, setMinimized] = useState({});
    const [overlap, setOverlap] = useState({});
    const [launcher, setLauncher] = useState(false);
    const [welcome, setWelcome] = useState(true);
    const [reveal, setReveal] = useState(false);
    const [folders, setFolders] = useState(() =>
        readList('new_folders').filter(
            (folder) => typeof folder.name === 'string',
        ),
    );
    const [naming, setNaming] = useState(false);
    const [menu, setMenu] = useState(null);
    const current = [...order].reverse().find((id) => !minimized[id]);
    const closed = {},
        focused = {},
        favorites = {};
    for (const app of apps) {
        closed[app.id] = !order.includes(app.id);
        focused[app.id] = app.id === current;
        favorites[app.id] = app.favourite || !closed[app.id];
    }

    function focus(id) {
        setOrder((previous) =>
            previous.at(-1) === id
                ? previous
                : [...previous.filter((item) => item !== id), id],
        );
    }
    function openApp(id) {
        if (
            !apps.some(
                (app) => app.id === id && !app.disabled && !app.isExternalApp,
            )
        )
            return;
        setLauncher(false);
        setReveal(false);
        setMinimized((previous) => ({ ...previous, [id]: false }));
        focus(id);
        updateFrequency(id);
        ReactGA.event({
            category: 'Open App',
            action: 'Opened ' + id + ' window',
        });
    }
    const closeApp = React.useCallback((id) => {
        setOrder((previous) => previous.filter((item) => item !== id));
        const url = new URL(location.href);
        if (url.searchParams.get('app') === id) {
            url.searchParams.delete('app');
            if (id === 'vscode') url.searchParams.delete('repo');
            history.replaceState(null, '', url);
        }
    }, []);
    const hideSideBar = React.useCallback((id, hidden) => {
        if (id === null) setReveal(!hidden);
        else
            setOverlap((previous) =>
                previous[id] === hidden
                    ? previous
                    : { ...previous, [id]: hidden },
            );
    }, []);
    function addToDesktop(name) {
        const clean = name.trim();
        if (!clean || folders.some((folder) => folder.name === clean)) return;
        const next = [
            ...folders,
            { id: 'new-folder-' + Date.now(), name: clean },
        ];
        setFolders(next);
        writePreference('new_folders', JSON.stringify(next));
        setNaming(false);
    }

    useEffect(() => {
        const escape = (e) => {
            if (e.key === 'Escape') {
                setLauncher(false);
                setNaming(false);
                setMenu(null);
            }
        };
        document.addEventListener('keydown', escape);
        return () => document.removeEventListener('keydown', escape);
    }, []);

    const gnome = desktopEnvironment === 'gnome';
    const panel = {
        apps,
        closed_windows: closed,
        focused_windows: focused,
        favourite_apps: favorites,
        isMinimized: minimized,
        openAppByAppId: openApp,
        showAllApps: () => setLauncher((value) => !value),
    };
    return (
        <div
            className={'window-parent ' + desktopEnvironment}
            onContextMenu={(e) => {
                if (e.target.closest('input,textarea,a,iframe')) return;
                e.preventDefault();
                const desktop = e.target.dataset.context === 'desktop-area';
                const element = document.getElementById(
                    desktop ? 'desktop-menu' : 'default-menu',
                );
                element.style.left =
                    Math.max(0, Math.min(e.clientX, innerWidth - 215)) + 'px';
                element.style.top =
                    Math.max(0, Math.min(e.clientY, innerHeight - 310)) + 'px';
                setMenu(desktop ? 'desktop' : 'default');
            }}
            onClick={(e) => {
                setMenu(null);
                if (e.target.closest('#open-settings')) openApp('settings');
            }}
        >
            <BackgroundImage img={bg_image_name} />
            {gnome ? (
                <>
                    <Navbar
                        lockScreen={lockScreen}
                        shutDown={shutDown}
                        showApps={panel.showAllApps}
                    />
                    <SideBar
                        {...panel}
                        hide={!!overlap[current] && !reveal && !launcher}
                        hideSideBar={hideSideBar}
                    />
                </>
            ) : (
                <KdePanel {...panel} shutDown={shutDown} />
            )}
            <div className="desktop-area" data-context="desktop-area">
                {!current &&
                    !launcher &&
                    (welcome ? (
                        <Welcome
                            openApp={openApp}
                            dismiss={() => setWelcome(false)}
                        />
                    ) : (
                        <button
                            className="show-welcome"
                            onClick={() => setWelcome(true)}
                        >
                            Show welcome
                        </button>
                    ))}
                <div className="shortcuts">
                    {apps
                        .filter((app) => app.desktop_shortcut)
                        .map((app) => (
                            <ArchApp
                                key={app.id}
                                {...app}
                                name={app.title}
                                openApp={openApp}
                            />
                        ))}
                    {folders.map((folder) => (
                        <span className="shortcut" key={folder.id}>
                            <img
                                width="42"
                                src="/themes/Yaru/system/arch_folder.svg"
                                alt="Folder"
                            />
                            {folder.name}
                        </span>
                    ))}
                </div>
                {order.map((id) => {
                    const app = apps.find((item) => item.id === id);
                    return (
                        <Window
                            key={id}
                            {...app}
                            addFolder={addToDesktop}
                            closed={closeApp}
                            openApp={openApp}
                            focus={focus}
                            isFocused={id === current}
                            hideSideBar={hideSideBar}
                            hasMinimised={() =>
                                setMinimized((previous) => ({
                                    ...previous,
                                    [id]: true,
                                }))
                            }
                            minimized={minimized[id]}
                            changeBackgroundImage={changeBackgroundImage}
                            bg_image_name={bg_image_name}
                        />
                    );
                })}
            </div>
            {launcher && (
                <AllApplications
                    apps={apps}
                    close={() => setLauncher(false)}
                    openApp={openApp}
                />
            )}
            <DesktopMenu
                active={menu === 'desktop'}
                openApp={openApp}
                addNewFolder={() => setNaming(true)}
            />
            <DefaultMenu active={menu === 'default'} />
            {naming && (
                <form
                    className="new-folder"
                    onSubmit={(event) => {
                        event.preventDefault();
                        addToDesktop(event.currentTarget.elements.folder.value);
                    }}
                >
                    <label>
                        New folder name
                        <input
                            name="folder"
                            required
                            autoFocus
                            maxLength={48}
                        />
                    </label>
                    <button type="submit">Create</button>
                    <button type="button" onClick={() => setNaming(false)}>
                        Cancel
                    </button>
                </form>
            )}
        </div>
    );
}
