import React from 'react';
import SideBarApp from '../base/side_bar_app';

export default function SideBar(props) {
    return (
        <aside
            className={'dock-wrap' + (props.hide ? ' tucked' : '')}
            onMouseEnter={() => props.hideSideBar(null, false)}
            onMouseLeave={() => props.hideSideBar(null, true)}
        >
            <nav className="dock" aria-label="Application dock">
                {props.apps
                    .filter((app) => props.favourite_apps[app.id])
                    .map((app) => (
                        <SideBarApp
                            key={app.id}
                            {...app}
                            isClose={props.closed_windows}
                            isFocus={props.focused_windows}
                            openApp={props.openAppByAppId}
                            isMinimized={props.isMinimized}
                        />
                    ))}
                <button
                    className="all-apps"
                    aria-label="Show applications"
                    onClick={props.showAllApps}
                >
                    <img
                        width="28"
                        src="/themes/Yaru/system/view-app-grid-symbolic.svg"
                        alt=""
                    />
                </button>
            </nav>
        </aside>
    );
}
