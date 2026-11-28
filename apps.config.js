import { lazy } from 'react';

const Contact = lazy(() => import('./components/apps/gedit'));
const About = lazy(() => import('./components/apps/jeevan'));
const Projects = lazy(() => import('./components/apps/projects'));
const Chat = lazy(() => import('./components/apps/sequoia'));
const Terminal = lazy(() => import('./components/apps/terminal'));
const Chrome = lazy(() => import('./components/apps/chrome'));
const Code = lazy(() => import('./components/apps/vscode'));
const Spotify = lazy(() => import('./components/apps/spotify'));
const Calc = lazy(() => import('./components/apps/calc'));
const Trash = lazy(() => import('./components/apps/trash'));
const Todoist = lazy(() => import('./components/apps/todoist'));

const apps = [
    { id: 'projects', title: 'Projects', icon: '/themes/Yaru/status/projects.svg', Component: Projects, primary: true },
    { id: 'about-jeevan', title: 'About Jeevan U', icon: '/themes/Yaru/system/user-home.png', Component: About, primary: true },
    { id: 'gedit', title: 'Contact', icon: '/themes/Yaru/apps/gedit.png', Component: Contact, primary: true },
    { id: 'terminal', title: 'Terminal', icon: '/themes/Yaru/apps/bash.png', Component: Terminal, primary: true },
    { id: 'sequoia', title: 'Sequoia AI', icon: '/themes/Yaru/apps/sequoia.svg', Component: Chat },
    { id: 'settings', title: 'Settings', icon: '/themes/Yaru/apps/gnome-control-center.png' },
    { id: 'chrome', title: 'Browser demo', icon: '/themes/Yaru/apps/chrome.png', Component: Chrome, suspendOnHide: true },
    { id: 'vscode', title: 'VS Code', icon: '/themes/Yaru/apps/vscode.png', Component: Code, suspendOnHide: true },
    { id: 'spotify', title: 'Spotify', icon: '/themes/Yaru/apps/spotify.png', Component: Spotify, suspendOnHide: true },
    { id: 'calc', title: 'Calculator', icon: '/themes/Yaru/apps/calc.png', Component: Calc, suspendOnHide: true },
    { id: 'trash', title: 'Trash', icon: '/themes/Yaru/system/user-trash-full.png', Component: Trash },
    { id: 'todo-ist', title: 'Todoist', icon: '/themes/Yaru/system/arch_folder.svg', Component: Todoist, suspendOnHide: true },
    { id: 'github', title: 'GitHub', icon: '/themes/Yaru/apps/github.png', url: 'https://github.com/jeevanu345' },
];

export default apps;
