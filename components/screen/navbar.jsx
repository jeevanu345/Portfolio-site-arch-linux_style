import React, { useState } from 'react';
import Clock from '../util components/clock';
import Status from '../util components/status';
import StatusCard from '../util components/status_card';

export default function Navbar({ lockScreen, shutDown, showApps }) {
    const [open, setOpen] = useState(false);
    return (
        <nav
            className="linux-nav"
            aria-label="Desktop"
            onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
            }}
        >
            <button onClick={showApps}>
                <img
                    src="/themes/Yaru/status/arch_logo.svg"
                    width="20"
                    alt=""
                />
                Activities
            </button>
            <Clock />
            <button
                id="status-bar"
                aria-label="System status"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
            >
                <Status />
            </button>
            <StatusCard
                shutDown={shutDown}
                lockScreen={lockScreen}
                visible={open}
                toggleVisible={() => setOpen(false)}
            />
        </nav>
    );
}
