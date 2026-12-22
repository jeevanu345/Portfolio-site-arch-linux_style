import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
    ExternalLink,
    GitBranch,
    Maximize2,
    FolderGit2,
    Monitor,
} from 'lucide-react';
import DesktopSelect from '../base/desktop_select';
import FilePicker from '../base/file_picker';
import snapshots from '../../data/source-files.json';
import {
    canPreview,
    sourceFile,
    sourceWorkspace,
} from '../../lib/source-workspace.mjs';

const repositories = [
    { value: 'linux', label: 'Arch Linux portfolio', icon: Monitor },
    { value: 'regular', label: 'Regular portfolio', icon: FolderGit2 },
];

const SourceEditor = lazy(() => import('./source-editor'));

export default function VsCode() {
    const [selection, setSelection] = useState(() =>
        new URLSearchParams(window.location.search).get('repo') === 'regular'
            ? 'regular'
            : 'linux',
    );
    const workbench = React.useRef(null);
    const repositoryMenu = React.useRef(null);
    // Modal focus trapping in the host document does not cross iframe boundaries.
    // Pause focus in the same-origin workbench while the menu is mounted.
    const syncFocus = React.useCallback(() => {
        const body = workbench.current?.contentDocument?.body;
        if (body) body.inert = Boolean(repositoryMenu.current);
    }, []);
    const menuRef = React.useCallback(
        (menu) => {
            repositoryMenu.current = menu;
            syncFocus();
        },
        [syncFocus],
    );

    const [simple, setSimple] = useState(false);
    const { repository, editor } = sourceWorkspace(selection);

    function changeRepository(next) {
        setSelection(next);
        const url = new URL(window.location.href);
        url.searchParams.set('app', 'vscode');
        url.searchParams.set('repo', next);
        window.history.replaceState(null, '', url);
    }

    return (
        <div className="arch-source-workspace">
            {simple ? (
                <Preview key={selection} selection={selection} />
            ) : (
                <iframe
                    key={editor}
                    ref={workbench}
                    onLoad={syncFocus}
                    className="code-workbench"
                    title="VS Code workbench (read-only)"
                    src={'/workbench.html?repo=' + selection}
                    referrerPolicy="no-referrer"
                />
            )}
            <nav className="code-strip" aria-label="Source workspace">
                <DesktopSelect
                    label="Repository"
                    menuRef={menuRef}
                    options={repositories}
                    value={selection}
                    onChange={changeRepository}
                />
                <span>Read-only</span>
                <button onClick={() => setSimple(!simple)}>
                    {simple ? 'VS Code' : 'Simple view'}
                </button>
                <a
                    aria-label="Open full VS Code"
                    title="Full screen"
                    href={'/workbench.html?repo=' + selection}
                    target="_blank"
                    rel="noreferrer"
                >
                    <Maximize2 size={15} /> <span>Full screen</span>
                </a>
                <a
                    aria-label="Open GitHub1s"
                    title="GitHub1s"
                    href={editor}
                    target="_blank"
                    rel="noreferrer"
                >
                    <ExternalLink size={15} /> <span>GitHub1s</span>
                </a>
                <a
                    aria-label="View repository on GitHub"
                    title="GitHub"
                    href={repository}
                    target="_blank"
                    rel="noreferrer"
                >
                    <GitBranch size={15} /> <span>GitHub</span>
                </a>
            </nav>
        </div>
    );
}

function Preview({ selection }) {
    const { tree } = sourceWorkspace(selection);
    const [picked, setPicked] = useState(() => sourceWorkspace(selection).file);
    const [liveTree, setLiveTree] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [notice, setNotice] = useState('');
    const files =
        liveTree?.selection === selection
            ? liveTree.files
            : snapshots[selection];
    const file = files.includes(picked)
        ? picked
        : sourceWorkspace(selection).file;
    const { raw, github } = sourceFile(selection, file);

    useEffect(() => {
        const request = new AbortController();
        if (!refreshing) return;
        setNotice('');
        fetch(tree, { signal: request.signal })
            .then((response) => (response.ok ? response.json() : null))
            .then((data) => {
                if (request.signal.aborted) return;
                if (!Array.isArray(data?.tree) || data.truncated)
                    throw new Error('Tree unavailable');
                const paths = data.tree
                    .filter(
                        (entry) =>
                            entry.type === 'blob' &&
                            typeof entry.path === 'string',
                    )
                    .map((entry) => entry.path)
                    .sort();
                if (paths.length) setLiveTree({ selection, files: paths });
            })
            .catch(() => {
                if (!request.signal.aborted)
                    setNotice(
                        'GitHub unavailable. Showing the saved file list.',
                    );
            })
            .finally(() => {
                if (!request.signal.aborted) setRefreshing(false);
            });
        return () => request.abort();
    }, [selection, tree, refreshing]);

    return (
        <>
            <div className="arch-source-file">
                <span>File</span>
                <FilePicker files={files} value={file} onChange={setPicked} />
                <button
                    disabled={refreshing}
                    onClick={() => setRefreshing(true)}
                >
                    {refreshing ? 'Refreshing…' : 'Refresh files'}
                </button>
                {notice && <span role="status">{notice}</span>}
            </div>
            {canPreview(file) ? (
                <SourceFile key={raw} file={file} url={raw} github={github} />
            ) : (
                <p className="arch-source-message">
                    This file can be opened{' '}
                    <a href={github} target="_blank" rel="noreferrer">
                        on GitHub
                    </a>
                    .
                </p>
            )}
        </>
    );
}

function SourceFile({ file, url, github }) {
    const [result, setResult] = useState(null);
    useEffect(() => {
        const request = new AbortController();
        fetch(url, { signal: request.signal })
            .then((response) => {
                if (!response.ok) throw new Error('Source unavailable');
                return response.text();
            })
            .then((content) => {
                if (!request.signal.aborted) setResult({ content });
            })
            .catch(() => {
                if (!request.signal.aborted) setResult({ error: true });
            });
        return () => request.abort();
    }, [url]);

    if (!result)
        return (
            <p className="arch-source-message" role="status">
                Loading source from GitHub…
            </p>
        );
    if (result.error)
        return (
            <p className="arch-source-message" role="alert">
                Source is unavailable.{' '}
                <a href={github} target="_blank" rel="noreferrer">
                    Open on GitHub
                </a>
                .
            </p>
        );
    return (
        <Suspense
            fallback={
                <pre className="arch-source-preview">
                    <code>{result.content}</code>
                </pre>
            }
        >
            <SourceEditor file={file} content={result.content} />
        </Suspense>
    );
}

export const displayVsCode = () => <VsCode />;
