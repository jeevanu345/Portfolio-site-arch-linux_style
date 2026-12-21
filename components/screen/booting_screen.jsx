import React from 'react';

export default function BootingScreen({ visible, isShutDown, turnOn }) {
    if (!visible && !isShutDown) return null;
    return (
        <div className="boot">
            <img
                width="74"
                src="/themes/Yaru/status/arch_logo.svg"
                alt="Arch Linux"
            />
            {isShutDown ? (
                <button onClick={turnOn} aria-label="Power on">
                    <img
                        width="32"
                        src="/themes/Yaru/status/power-button.svg"
                        alt=""
                    />
                </button>
            ) : (
                <span role="status">Starting Arch Linux…</span>
            )}
        </div>
    );
}
