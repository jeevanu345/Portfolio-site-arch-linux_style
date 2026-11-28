import React, { useState } from 'react';
import { sourceWorkspace } from '../../lib/source-workspace.mjs';

export default function VsCode() {
    const [selection, setSelection] = useState(() =>
        new URLSearchParams(window.location.search).get('repo') === 'regular' ? 'regular' : 'linux'
    );
    const { repository, editor } = sourceWorkspace(selection);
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
                    <a href={editor} target="_blank" rel="noreferrer">Open VS Code in new tab ↗</a>
                    <a href={repository} target="_blank" rel="noreferrer">View on GitHub ↗</a>
                </div>
            </div>
            <iframe
                key={editor}
                src={editor}
                title={`${label} source in read-only VS Code`}
                sandbox="allow-same-origin allow-scripts"
                referrerPolicy="no-referrer"
            />
        </div>
    );
}
