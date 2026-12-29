import React from 'react';

export default function SideBarApp({
    id,
    title,
    icon,
    isClose,
    isFocus,
    openApp,
}) {
    return (
        <button
            id={'sidebar-' + id}
            data-dock={id}
            title={title}
            aria-label={title}
            className={isFocus[id] ? 'active' : ''}
            onClick={() => openApp(id)}
        >
            <img width="32" height="32" src={icon} alt="" />
            {!isClose[id] && <i />}
        </button>
    );
}
