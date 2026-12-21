import { wallpapers } from '../../lib/preferences';
import React from 'react';
import Clock from '../util components/clock';

export default function LockScreen(props) {
    React.useEffect(() => {
        if (!props.isLocked) return;
        window.addEventListener('click', props.unLockScreen);
        window.addEventListener('keypress', props.unLockScreen);
        return () => {
            window.removeEventListener('click', props.unLockScreen);
            window.removeEventListener('keypress', props.unLockScreen);
        };
    }, [props.isLocked, props.unLockScreen]);

    return (
        <div
            id="arch-linux-lock-screen"
            style={{ zIndex: '100' }}
            className={
                (props.isLocked
                    ? ' visible translate-y-0 '
                    : ' invisible -translate-y-full ') +
                ' absolute outline-none bg-black bg-opacity-90 transform duration-500 select-none top-0 right-0 overflow-hidden m-0 p-0 h-screen w-screen'
            }
        >
            <div
                style={{
                    backgroundImage: `url(${wallpapers[props.bgImgName]})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                    backgroundPositionX: 'center',
                }}
                className="absolute top-0 left-0 w-full h-full transform z-20 blur-md "
            ></div>
            <div className="w-full h-full z-50 overflow-hidden relative flex flex-col justify-center items-center text-white">
                <div className=" text-7xl">
                    <Clock onlyTime={true} />
                </div>
                <div className="mt-4 text-xl font-medium">
                    <Clock onlyDay={true} />
                </div>
                <div className=" mt-16 text-base">
                    Click or Press a key to unlock
                </div>
            </div>

            {/* Desktop Environment Selector */}
            <div
                className="absolute bottom-5 right-5 z-50 text-white flex items-center cursor-default"
                onClick={(e) => {
                    e.stopPropagation();
                    e.nativeEvent.stopImmediatePropagation();
                }}
            >
                <span className="mr-2 text-sm font-medium">Session:</span>
                <select
                    value={props.desktopEnvironment}
                    onChange={(e) =>
                        props.setDesktopEnvironment(e.target.value)
                    }
                    className="bg-black bg-opacity-50 border border-gray-600 rounded px-2 py-1 outline-none text-sm cursor-pointer"
                >
                    <option value="gnome">GNOME</option>
                    <option value="kde">KDE Plasma</option>
                </select>
            </div>
        </div>
    );
}
