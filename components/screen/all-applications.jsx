import React, { useState } from 'react';
import ArchApp from '../base/arch_app';
import { readPreference } from '../../lib/preferences';

function frequentApps() {
    try {
        const list = JSON.parse(readPreference('frequentApps'));
        return Array.isArray(list) ? list.map((item) => item.id) : [];
    } catch {
        return [];
    }
}

export default function AllApplications({ apps, openApp, close }) {
    const [query, setQuery] = useState('');
    const [frequent, setFrequent] = useState(false);
    const recent = frequentApps();
    const visible = apps.filter(
        (app) =>
            !app.disabled &&
            app.title.toLowerCase().includes(query.trim().toLowerCase()) &&
            (!frequent || recent.includes(app.id)),
    );
    if (frequent)
        visible.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    return (
        <section
            className="launcher"
            aria-label="Applications"
            onClick={(e) => {
                if (e.target === e.currentTarget) close();
            }}
        >
            <input
                type="search"
                autoFocus
                value={query}
                aria-label="Search applications"
                placeholder="Search applications"
                onChange={(e) => setQuery(e.target.value)}
            />
            <nav>
                <button
                    aria-pressed={!frequent}
                    onClick={() => setFrequent(false)}
                >
                    All apps
                </button>
                <button
                    aria-pressed={frequent}
                    onClick={() => setFrequent(true)}
                >
                    Frequent
                </button>
                <button onClick={close}>Close</button>
            </nav>
            <div>
                {visible.map((app) => (
                    <ArchApp
                        key={app.id}
                        {...app}
                        name={app.title}
                        launcher
                        openApp={openApp}
                    />
                ))}
            </div>
            {!visible.length && <p>No matching apps</p>}
        </section>
    );
}
