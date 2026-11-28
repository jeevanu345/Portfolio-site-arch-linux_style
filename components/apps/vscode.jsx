import React, { lazy, Suspense, useEffect, useState } from 'react';
import snapshots from '../../data/source-files.json';
import { canPreview, sourceFile, sourceWorkspace } from '../../lib/source-workspace.mjs';

const SourceEditor = lazy(() => import('./source-editor'));

export default function VsCode() {
    const [selection, setSelection] = useState(() =>
        new URLSearchParams(window.location.search).get('repo') === 'regular' ? 'regular' : 'linux'
    );
    const { repository, tree } = sourceWorkspace(selection);
    const [picked, setPicked] = useState(() => sourceWorkspace(selection).file);
    const [liveTree, setLiveTree] = useState(null);
    const files = liveTree?.selection === selection ? liveTree.files : snapshots[selection];
    const file = files.includes(picked) ? picked : sourceWorkspace(selection).file;
    const { raw, github, editor } = sourceFile(selection, file);

    useEffect(() => {
        const request = new AbortController();
        fetch(tree, { signal: request.signal })
            .then(response => response.ok ? response.json() : null)
            .then(data => {
                if (request.signal.aborted || !Array.isArray(data?.tree)) return;
                const paths = data.tree
                    .filter(entry => entry.type === 'blob' && typeof entry.path === 'string')
                    .map(entry => entry.path)
                    .sort();
                if (paths.length) setLiveTree({ selection, files: paths });
            })
            .catch(() => { /* Keep the published file list when the GitHub API is unavailable. */ });
        return () => request.abort();
    }, [selection, tree]);

    return (
        <div className="arch-source-workspace">
            <div className="arch-source-toolbar">
                <label>
                    Repository
                    <select aria-label="Repository" value={selection} onChange={event => {
                        const next = event.target.value;
                        setSelection(next);
                        setPicked(sourceWorkspace(next).file);
                    }}>
                        <option value="linux">Arch Linux portfolio</option>
                        <option value="regular">Regular portfolio</option>
                    </select>
                </label>
                <span>Read-only</span>
                <div className="arch-source-links">
                    <a href={editor} target="_blank" rel="noreferrer">Open full VS Code ↗</a>
                    <a href={repository} target="_blank" rel="noreferrer">View repository on GitHub ↗</a>
                </div>
            </div>
            <div className="arch-source-file">
                <label>File
                    <select aria-label="File" value={file} onChange={event => setPicked(event.target.value)}>
                        {files.map(path => <option value={path} key={path}>{path}</option>)}
                    </select>
                </label>
            </div>
            {canPreview(file)
                ? <SourceFile key={raw} file={file} url={raw} github={github} />
                : <p className="arch-source-message">This file can be opened <a href={github} target="_blank" rel="noreferrer">on GitHub</a>.</p>}
        </div>
    );
}

function SourceFile({ file, url, github }) {
    const [result, setResult] = useState(null);
    useEffect(() => {
        const request = new AbortController();
        fetch(url, { signal: request.signal })
            .then(response => {
                if (!response.ok) throw new Error('Source unavailable');
                return response.text();
            })
            .then(content => { if (!request.signal.aborted) setResult({ content }); })
            .catch(() => { if (!request.signal.aborted) setResult({ error: true }); });
        return () => request.abort();
    }, [url]);

    if (!result) return <p className="arch-source-message" role="status">Loading source from GitHub…</p>;
    if (result.error) return <p className="arch-source-message" role="alert">Source is unavailable. <a href={github} target="_blank" rel="noreferrer">Open on GitHub</a>.</p>;
    return (
        <Suspense fallback={<pre className="arch-source-preview"><code>{result.content}</code></pre>}>
            <SourceEditor file={file} content={result.content} />
        </Suspense>
    );
}

export const displayVsCode = () => <VsCode />;
