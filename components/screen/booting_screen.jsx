import React from 'react';
import Clock from '../util components/clock';
import Status from '../util components/status';

// Official light wordmark from https://archlinux.org/art/
const logo = '/images/logos/archlinux.svg';

export default function BootingScreen({ phase, wallpaper, session, turnOn }) {
    if (phase === 'desktop' || phase === 'locked') return null;
    if (phase === 'off') {
        return (
            <div className="boot boot-off">
                <img width="180" src={logo} alt="Arch Linux" />
                <button onClick={turnOn} aria-label="Power on">
                    <img width="32" src="/themes/Yaru/status/power-button.svg" alt="" />
                </button>
            </div>
        );
    }

    const login = phase === 'login';
    return (
        <div className="boot boot-start" data-phase={phase}>
            <div
                className="boot-wallpaper"
                aria-hidden="true"
                style={{ backgroundImage: `url("${wallpaper}")` }}
            />
            <img className="boot-logo" src={logo} alt="Arch Linux" />
            <div className="boot-panel linux-nav" aria-hidden="true">
                <Clock />
                <Status />
            </div>
            <div className="boot-user" aria-hidden={!login}>
                <div className="boot-avatar">
                    <img src="/images/logos/bitmoji.png" alt="" />
                </div>
                <strong>Jeevan U</strong>
            </div>
            <div className="boot-status" role="status" aria-atomic="true">
                <span className="boot-spinner" aria-hidden="true" />
                {login ? (
                    <span>Logging in…<span className="sr-only">
                        {session === 'kde' ? ' KDE Plasma' : ' GNOME'} as Jeevan U
                    </span></span>
                ) : (
                    <span className="sr-only">Starting Arch Linux…</span>
                )}
            </div>
        </div>
    );
}
