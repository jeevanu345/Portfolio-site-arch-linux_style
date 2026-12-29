import React from 'react';
import { previews } from '../../lib/preferences';

export function Settings({ currBgImgName, changeBackgroundImage }) {
    return (
        <div className="wall-options">
            <h2>Desktop wallpaper</h2>
            <div>
                {Object.keys(previews).map(key => (
                    <button
                        key={key}
                        aria-label={key === 'dusk' ? 'Pixel sunset' : key}
                        aria-pressed={key === currBgImgName}
                        onClick={() => changeBackgroundImage(key)}
                        style={{ backgroundImage: 'url(' + previews[key] + ')' }}
                    />
                ))}
            </div>
        </div>
    );
}
export default Settings;
export const displaySettings = () => <Settings />;
