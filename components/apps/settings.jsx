import React from 'react';
import { wallpapers } from '../../lib/preferences';

export default function Settings({ preferences, update, reset, onDemo }) {
    return (
        <div className="arch-settings">
            <div className="arch-settings-options">
                <label>Desktop environment
                    <select value={preferences.environment} onChange={event => update('environment', event.target.value)}>
                        <option value="gnome">GNOME</option><option value="kde">KDE</option>
                    </select>
                </label>
                <label>Motion
                    <select value={preferences.motion} onChange={event => update('motion', event.target.value)}>
                        <option value="system">Follow system</option><option value="reduced">Reduced</option>
                    </select>
                </label>
            </div>
            <h3>Wallpaper</h3>
            <div className="arch-wallpapers">
                {Object.entries(wallpapers).map(([id, url], index) => (
                    <button type="button" key={id} aria-label={`Wallpaper ${index + 1}`}
                        aria-pressed={preferences.wallpaper === id} onClick={() => update('wallpaper', id)}>
                        <img src={url} alt="" loading="lazy" />
                    </button>
                ))}
            </div>
            <h3>Desktop demos</h3>
            <div className="arch-actions">
                <button type="button" onClick={() => onDemo('boot')}>Replay boot</button>
                <button type="button" onClick={() => onDemo('lock')}>Preview lock</button>
                <button type="button" onClick={() => onDemo('shutdown')}>Preview shutdown</button>
                <button type="button" onClick={reset}>Restore appearance defaults</button>
            </div>
        </div>
    );
}

export { Settings };
export const displaySettings = () => <Settings />;
