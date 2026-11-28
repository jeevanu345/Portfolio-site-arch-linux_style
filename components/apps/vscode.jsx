import React, { useEffect, useState } from 'react';
import { sourceWorkspace } from '../../lib/source-workspace.mjs';

export default function VsCode() {
    const [selection, setSelection] = useState(() =>
        new URLSearchParams(window.location.search).get('repo') === 'regular' ? 'regular' : 'linux'
    );
    const [preview, setPreview] = useState(false);
    const { repository, editor, file, raw } = sourceWorkspace(selection);
    const label = selection === 'regular' ? 'Regular portfolio' : 'Arch Linux portfolio';

    return (
        <div className="arch-source-workspace">
            <div className="arch-source-toolbar">
                <label>
                    Repository
                    <select value={selection} onChange={event => setSelection(event.target.value)}>
                        <option value="linux">Arch Linux portfolio</option>
                        <option value="regular">Regular portfolio</option>
                    </select>
                </label>
                <span>Read-only</span>
                <div className="arch-source-links">
                    <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>
                        {preview ? 'Back to VS Code' : 'Preview source'}
                    </button>
                    <a href={editor} target="_blank" rel="noreferrer">Open VS Code in new tab ↗</a>
                    <a href={repository} target="_blank" rel="noreferrer">View on GitHub ↗</a>
                </div>
            </div>
            {preview ? <SourcePreview key={raw} file={file} url={raw} /> : <iframe
                key={editor}
                src={editor}
                title={`${label} source in read-only VS Code`}
                sandbox="allow-same-origin allow-scripts"
                referrerPolicy="no-referrer"
            />}
        </div>
    );
}

function SourcePreview({ file, url }) {
    const [result, setResult] = useState(null);
    useEffect(() => {
        const request = new AbortController();
        fetch(url, { signal: request.signal })
            .then(response => {
                if (!response.ok) throw new Error('Source unavailable');
                return response.text();
            })
            .then(content => setResult({ content }))
            .catch(() => { if (!request.signal.aborted) setResult({ error: true }); });
        return () => request.abort();
    }, [url]);

    return (
        <section className="arch-source-preview" aria-label={file}>
            <h3>{file}</h3>
            {!result && <p role="status">Loading source from GitHub…</p>}
            {result?.error && <p role="alert">Source preview is unavailable. Open the repository on GitHub.</p>}
            {result?.content && <pre tabIndex={0}><code>{result.content}</code></pre>}
        </section>
    );
}

export const displayVsCode = () => <VsCode />;
