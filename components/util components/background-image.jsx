import React from 'react';
import { wallpapers } from '../../lib/preferences';

export default function BackgroundImage({ img }) {
    return (
        <div
            className={'wallpaper ' + img}
            aria-hidden="true"
            style={{ backgroundImage: 'url(' + wallpapers[img] + ')' }}
        >
            {img === 'dusk' && (
                <>
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                </>
            )}
        </div>
    );
}
