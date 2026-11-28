import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import 'monaco-editor/languages/definitions/javascript/register.js';
import 'monaco-editor/languages/definitions/typescript/register.js';
import 'monaco-editor/languages/definitions/css/register.js';
import 'monaco-editor/languages/definitions/markdown/register.js';

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };

function languageFor(file) {
    if (/\.[cm]?jsx?$/i.test(file)) return 'javascript';
    if (/\.[cm]?tsx?$/i.test(file)) return 'typescript';
    if (/\.css$/i.test(file)) return 'css';
    if (/\.mdx?$/i.test(file)) return 'markdown';
    return 'plaintext';
}

export default function SourceEditor({ content, file }) {
    const container = useRef(null);
    useEffect(() => {
        const model = monaco.editor.createModel(content, languageFor(file));
        const editor = monaco.editor.create(container.current, {
            model,
            readOnly: true,
            domReadOnly: true,
            automaticLayout: true,
            theme: 'vs-dark',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            folding: false,
            wordWrap: 'on',
            ariaLabel: `${file}, read-only source`,
        });
        return () => {
            editor.dispose();
            model.dispose();
        };
    }, [content, file]);

    return <div ref={container} className="arch-source-editor" />;
}
