import React, { useState } from 'react';
import {
    Combobox,
    ComboboxInput,
    ComboboxButton,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';
import { Check, ChevronDown, FileCode2, FileText, Search } from 'lucide-react';
import { canPreview } from '../../lib/source-workspace.mjs';

// Position the selection after the anchored portal has measured the menu.
// Browsers otherwise sometimes reopen the list at the previous scroll offset.
function centerSelectedFile(list) {
    if (!list) return;
    // The first frame resolves the portal width, which changes line wrapping.
    requestAnimationFrame(() =>
        requestAnimationFrame(() => {
            const selected = list.querySelector('[aria-selected="true"]');
            if (list.isConnected && selected) {
                list.scrollTop =
                    selected.offsetTop -
                    (list.clientHeight - selected.offsetHeight) / 2;
            }
        }),
    );
}

export default function FilePicker({ files, value, onChange }) {
    const [query, setQuery] = useState('');
    const term = query.trim().toLowerCase();
    const paths = term
        ? files.filter((path) => path.toLowerCase().includes(term))
        : files;
    return (
        <Combobox
            value={value}
            onChange={(path) => {
                if (path) onChange(path);
            }}
            onClose={() => setQuery('')}
            immediate
        >
            <div className="file-picker">
                <Search size={15} aria-hidden />
                <ComboboxInput
                    aria-label="File"
                    title={value}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Find a file…"
                    displayValue={(path) => path}
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <ComboboxButton aria-label="Browse files">
                    <ChevronDown
                        className="menu-chevron"
                        size={15}
                        aria-hidden
                    />
                </ComboboxButton>
            </div>
            <ComboboxOptions
                ref={centerSelectedFile}
                anchor={{ to: 'bottom start', gap: 6, padding: 8 }}
                aria-label="Files"
                className="desktop-options file-options"
            >
                {paths.length === 0 && <p role="status">No matching files</p>}
                {paths.map((path) => {
                    const cut = path.lastIndexOf('/') + 1;
                    const Icon = canPreview(path) ? FileCode2 : FileText;
                    return (
                        <ComboboxOption
                            className="desktop-option"
                            key={path}
                            value={path}
                            title={path}
                            aria-label={path}
                        >
                            <Icon size={16} aria-hidden />
                            <span>
                                <span className="file-folder">
                                    {path.slice(0, cut)}
                                </span>
                                <span>{path.slice(cut)}</span>
                            </span>
                            <Check
                                size={16}
                                className="selected-mark"
                                aria-hidden
                            />
                        </ComboboxOption>
                    );
                })}
            </ComboboxOptions>
        </Combobox>
    );
}
