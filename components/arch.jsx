import React, { Component } from 'react';
import BootingScreen from './screen/booting_screen';
import Desktop from './screen/desktop';
import LockScreen from './screen/lock_screen';
import { wallpapers } from '../lib/preferences';
import ReactGA from 'react-ga4';
import { readPreference, writePreference } from '../lib/preferences';

export default class Arch extends Component {
    constructor() {
        super();
        this.state = {
            screen_locked: false,
            bg_image_name: 'dusk',
            booting_screen: false,
            shutDownScreen: false,
            desktopEnvironment: 'gnome',
        };
    }

    componentDidMount() {
        this.getLocalData();
    }

    setTimeOutBootScreen = () => {
        clearTimeout(this.timer);
        this.timer = setTimeout(
            () => {
                this.setState({ booting_screen: false });
            },
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 0
                : 650,
        );
    };

    componentWillUnmount() {
        clearTimeout(this.timer);
    }

    getLocalData = () => {
        // Get Previously selected Background Image
        let bg_image_name = readPreference('bg-image');
        if (Object.hasOwn(wallpapers, bg_image_name)) {
            this.setState({ bg_image_name });
        }

        let desktopEnvironment = readPreference('desktopEnvironment');
        if (['gnome', 'kde'].includes(desktopEnvironment)) {
            this.setState({ desktopEnvironment });
        }

        let booting_screen = readPreference('booting_screen');
        if (
            booting_screen !== null ||
            new URLSearchParams(location.search).has('app') ||
            matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            // user has visited site before
            this.setState({ booting_screen: false });
        } else {
            // user is visiting site for the first time
            this.setState({ booting_screen: true });
            writePreference('booting_screen', false);
            this.setTimeOutBootScreen();
        }

        if (new URLSearchParams(location.search).get('app') === 'vscode')
            return;

        // get shutdown state
        let shut_down = readPreference('shut-down');
        if (
            shut_down !== null &&
            shut_down !== undefined &&
            shut_down === 'true'
        )
            this.shutDown();
        else {
            // Get previous lock screen state
            let screen_locked = readPreference('screen-locked');
            if (screen_locked !== null && screen_locked !== undefined) {
                this.setState({
                    screen_locked: screen_locked === 'true' ? true : false,
                });
            }
        }
    };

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
        setTimeout(() => {
            this.setState({ screen_locked: true });
        }, 100); // waiting for all windows to close (transition-duration)
        writePreference('screen-locked', true);
    };

    unLockScreen = () => {
        ReactGA.send({
            hitType: 'pageview',
            page: '/desktop',
            title: 'Custom Title',
        });

        window.removeEventListener('click', this.unLockScreen);
        window.removeEventListener('keypress', this.unLockScreen);

        this.setState({ screen_locked: false });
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
        this.setState({ shutDownScreen: true });
        writePreference('shut-down', true);
    };

    turnOn = () => {
        ReactGA.send({
            hitType: 'pageview',
            page: '/desktop',
            title: 'Custom Title',
        });

        this.setState({ shutDownScreen: false, booting_screen: true });
        this.setTimeOutBootScreen();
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
                    isLocked={this.state.screen_locked}
                    bgImgName={this.state.bg_image_name}
                    unLockScreen={this.unLockScreen}
                    desktopEnvironment={this.state.desktopEnvironment}
                    setDesktopEnvironment={this.setDesktopEnvironment}
                />
                <BootingScreen
                    visible={this.state.booting_screen}
                    isShutDown={this.state.shutDownScreen}
                    turnOn={this.turnOn}
                />
                <Desktop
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
