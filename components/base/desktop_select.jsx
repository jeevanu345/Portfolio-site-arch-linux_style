import React from 'react';
import {
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
} from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';

// The portal keeps menus clear of draggable window clipping and editor frames.
export default function DesktopSelect({
    label,
    options,
    value,
    onChange,
    session = false,
    menuRef,
}) {
    const selected = options.find((item) => item.value === value);
    return (
        <Listbox value={value} onChange={onChange}>
            <ListboxButton
                className="desktop-select"
                aria-label={label}
                title={selected.label}
            >
                <selected.icon size={15} aria-hidden />
                <span>{selected.label}</span>
                <ChevronDown size={15} aria-hidden className="menu-chevron" />
            </ListboxButton>
            <ListboxOptions
                ref={menuRef}
                anchor={{
                    to: session ? 'top end' : 'top start',
                    gap: 6,
                    padding: 8,
                }}
                className={
                    'desktop-options ' +
                    (session ? 'session-options' : 'repo-options')
                }
                aria-label={label}
            >
                {options.map(({ value, label, icon: Icon }) => (
                    <ListboxOption
                        className="desktop-option"
                        key={value}
                        value={value}
                    >
                        <Icon size={16} aria-hidden />
                        {label}
                        <Check
                            className="selected-mark"
                            size={16}
                            aria-hidden
                        />
                    </ListboxOption>
                ))}
            </ListboxOptions>
        </Listbox>
    );
}
