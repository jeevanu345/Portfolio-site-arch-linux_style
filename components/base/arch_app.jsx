import React from 'react';

export default function ArchApp({
    name,
    id,
    icon,
    openApp,
    isExternalApp,
    url,
    launcher = false,
}) {
    function launch() {
        if (isExternalApp && url)
            window.open(url, '_blank', 'noopener,noreferrer');
        else openApp(id);
    }
    return (
        <button
            type="button"
            className="shortcut"
            id={(launcher ? 'launcher-' : 'app-') + id}
            onClick={launch}
            aria-label={name}
        >
            <img width="42" height="42" src={icon} alt="" />
            <span>
                {name}
                {isExternalApp && ' ↗'}
            </span>
        </button>
    );
}
