import React from 'react';

export default function ArchApp({ app, onOpen, pressed, className = '' }) {
    const icon = <img src={app.icon} alt="" width="26" height="26" />;
    return app.url ? (
        <a className={`arch-app ${className}`} id={`app-${app.id}`} href={app.url}>
            {icon}<span>{app.title}</span>
        </a>
    ) : (
        <button type="button" className={`arch-app ${className}`} id={`app-${app.id}`}
            aria-pressed={pressed} onClick={event => onOpen(app.id, event.currentTarget)}>
            {icon}<span>{app.title}</span>
        </button>
    );
}
