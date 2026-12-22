import React, { Component } from 'react';
import BootingScreen from './screen/booting_screen';
import Desktop from './screen/desktop';
import LockScreen from './screen/lock_screen';
import { bootStep, initialSession } from '../lib/launch.mjs';
import ReactGA from 'react-ga4';
import { readPreference, wallpapers, writePreference } from '../lib/preferences';

export default class Arch extends Component {
    constructor() {
        super();
        const wallpaper = readPreference('bg-image');
        this.state = {
            phase: initialSession(location.search, readPreference),
            bg_image_name: Object.hasOwn(wallpapers, wallpaper) ? wallpaper : 'dusk',
            desktopEnvironment: readPreference('desktopEnvironment') === 'kde' ? 'kde' : 'gnome',
        };
    }

    componentDidMount() {
        if (this.state.phase === 'splash') {
            const start = document.getElementById('root').dataset.bootStart;
            this.startBoot(Number(start ?? performance.now()));
        }
    }

    startBoot = (start) => {
        clearTimeout(this.timer);
        const update = () => {
            const { phase, remaining } = bootStep(performance.now() - start);
            this.setState({ phase });
            if (remaining) this.timer = setTimeout(update, Math.ceil(remaining));
        };
        update();
    };

    componentWillUnmount() {
        clearTimeout(this.timer);
        clearTimeout(this.lockTimer);
    }

    lockScreen = () => {
        // google analytics
        ReactGA.send({
            hitType: 'pageview',
            page: '/lock-screen',
            title: 'Lock Screen',
        });
        ReactGA.event({
            category: `Screen Change`,
            action: `Set Screen to Locked`,
        });

        document.getElementById('status-bar')?.blur();
        this.lockTimer = setTimeout(() => {
            this.setState({ phase: 'locked' });
        }, 100); // waiting for all windows to close (transition-duration)
        writePreference('screen-locked', true);
    };

    unLockScreen = () => {
        ReactGA.send({
            hitType: 'pageview',
            page: '/desktop',
            title: 'Custom Title',
        });

        this.setState({ phase: 'desktop' });
        writePreference('screen-locked', false);
    };

    changeBackgroundImage = (img_name) => {
        this.setState({ bg_image_name: img_name });
        writePreference('bg-image', img_name);
    };

    shutDown = () => {
        ReactGA.send({
            hitType: 'pageview',
            page: '/switch-off',
            title: 'Custom Title',
        });

        ReactGA.event({
            category: `Screen Change`,
            action: `Switched off Arch Linux`,
        });

        document.getElementById('status-bar')?.blur();
        clearTimeout(this.lockTimer);
        this.setState({ phase: 'off' });
        writePreference('shut-down', true);
    };

    turnOn = () => {
        ReactGA.send({
            hitType: 'pageview',
            page: '/desktop',
            title: 'Custom Title',
        });

        this.startBoot(performance.now());
        writePreference('shut-down', false);
    };

    setDesktopEnvironment = (de) => {
        this.setState({ desktopEnvironment: de });
        writePreference('desktopEnvironment', de);
    };

    render() {
        return (
            <div
                className="w-screen h-screen overflow-hidden"
                id="monitor-screen"
            >
                <LockScreen
                    isLocked={this.state.phase === 'locked'}
                    bgImgName={this.state.bg_image_name}
                    unLockScreen={this.unLockScreen}
                    desktopEnvironment={this.state.desktopEnvironment}
                    setDesktopEnvironment={this.setDesktopEnvironment}
                />
                <BootingScreen
                    phase={this.state.phase}
                    wallpaper={wallpapers[this.state.bg_image_name]}
                    session={this.state.desktopEnvironment}
                    turnOn={this.turnOn}
                />
                <Desktop
                    inactive={this.state.phase !== 'desktop'}
                    lockScreen={this.lockScreen}
                    bg_image_name={this.state.bg_image_name}
                    changeBackgroundImage={this.changeBackgroundImage}
                    desktopEnvironment={this.state.desktopEnvironment}
                    shutDown={this.shutDown}
                />
            </div>
        );
    }
}
