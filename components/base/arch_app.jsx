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
            onClick={(event) => {
                // Desktop files open on double-click. Touch, keyboard and
                // launcher activations only need a single action.
                if (
                    launcher ||
                    event.detail === 0 ||
                    event.nativeEvent.pointerType === 'touch' ||
                    window.matchMedia('(pointer: coarse)').matches ||
                    event.detail === 2
                )
                    launch();
            }}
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
