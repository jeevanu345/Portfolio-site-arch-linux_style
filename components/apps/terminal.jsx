import React, { useEffect, useRef, useState } from 'react';
import { readPreference } from '../../lib/preferences';
import {
    archLogo,
    errors,
    promptFor,
    quoteName,
    titleFor,
    uptime,
} from '../../lib/terminal.mjs';

const folders = {
    '~': ['books', 'projects', 'skills', 'languages', 'interests'],
    books: ['The Almanack of Naval Ravikant', 'The Magic of Thinking Big'],
    projects: ['RaftKV', 'Code-Repair-Agent', 'TapCart'],
    skills: ['Rust', 'Python', 'TypeScript', 'Docker', 'Linux'],
    languages: ['English', 'Kannada', 'Hindi'],
    interests: ['software engineering', 'deep learning', 'distributed systems'],
};
const appCommands = {
    projects: 'projects',
    about: 'about-jeevan',
    'about-jeevan': 'about-jeevan',
    contact: 'gedit',
    sendmsg: 'gedit',
    code: 'vscode',
    spotify: 'spotify',
    chrome: 'chrome',
    trash: 'trash',
    terminal: 'terminal',
    settings: 'settings',
};
const help =
    'Portfolio: projects, about, contact\nShell: cd, ls, pwd, echo, clear, exit, mkdir, fastfetch\nApps: code, spotify, chrome, trash, settings';
const palette = [
    ['#000', '#cc0000', '#4e9a06', '#c4a000', '#3465a4', '#75507b', '#06989a', '#d3d7cf'],
    ['#555753', '#ef2929', '#8ae234', '#fce94f', '#729fcf', '#ad7fa8', '#34e2e2', '#eeeeec'],
];

function Fastfetch() {
    // Read once, so the printed lines stay as they were when the command ran.
    const [info] = useState(() => [
        ['OS', 'Arch Linux x86_64'],
        ['Host', 'jeevanu.com'],
        ['Uptime', uptime(performance.now())],
        ['Shell', 'bash'],
        ['DE', readPreference('desktopEnvironment') === 'kde' ? 'KDE Plasma' : 'GNOME'],
        ['Resolution', `${innerWidth}x${innerHeight}`],
        ['Languages', folders.skills.slice(0, 3).join(', ')],
    ]);
    return (
        <div className="fastfetch">
            <pre aria-hidden="true">{archLogo}</pre>
            <div>
                <div>
                    <b>jeevan</b>@<b>archlinux</b>
                </div>
                <div>-------------------</div>
                {info.map(([label, value]) => (
                    <div key={label}>
                        <b>{label}</b>: {value}
                    </div>
                ))}
                {palette.map((colors, index) => (
                    <div key={index} className="fastfetch-colors" aria-hidden="true">
                        {colors.map((color) => (
                            <i key={color} style={{ background: color }} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Terminal({ addFolder, openApp, closeApp, active, setTitle }) {
    const [directory, setDirectory] = useState('~');
    const [rows, setRows] = useState(() => [
        {
            output: (
                <>
                    <Fastfetch />
                    Type 'help' for a list of commands.
                </>
            ),
        },
    ]);
    const [command, setCommand] = useState('');
    const [caret, setCaret] = useState(0);
    const [focused, setFocused] = useState(false);
    const input = useRef(null);
    const history = useRef([]);
    const historyIndex = useRef(0);
    const savedDraft = useRef('');

    useEffect(() => {
        if (
            active &&
            rows.length > 0 &&
            document.activeElement === input.current
        ) {
            input.current.scrollIntoView({ block: 'nearest' });
        }
    }, [rows, active]);

    useEffect(() => setTitle?.(titleFor(directory)), [directory, setTitle]);

    function type(value) {
        setCommand(value);
        setCaret(value.length);
    }

    function print(row) {
        setRows((previous) => [...previous, row].slice(-100));
    }

    function execute(event) {
        event.preventDefault();
        const raw = command.trim();
        if (!raw) {
            type('');
            print({ directory, command: '' });
            return;
        }
        const [name, ...args] = raw.split(/\s+/);
        const arg = args.join(' ');
        history.current = [...history.current, raw].slice(-100);
        historyIndex.current = history.current.length;
        savedDraft.current = '';
        type('');

        if (name === 'clear') {
            setRows([]);
            return;
        }
        if (name === 'exit') {
            closeApp?.();
            return;
        }
        let output;
        const target = Object.hasOwn(appCommands, name)
            ? appCommands[name]
            : undefined;
        if (target && (args.length === 0 || arg === '.')) {
            openApp(target);
        } else {
            switch (name) {
                case 'help':
                    output = help;
                    break;
                case 'pwd':
                    output =
                        directory === '~'
                            ? '/home/jeevan'
                            : `/home/jeevan/${directory}`;
                    break;
                case 'ls': {
                    const path = args[0] || directory;
                    output = Object.hasOwn(folders, path)
                        ? folders[path].map((entry, index) => (
                              <React.Fragment key={entry}>
                                  {index > 0 && '  '}
                                  <span className={path === '~' ? 'arch-terminal-dir' : undefined}>
                                      {quoteName(entry)}
                                  </span>
                              </React.Fragment>
                          ))
                        : errors.ls(path);
                    break;
                }
                case 'cd':
                    if (!arg || ['~', '..', '../'].includes(arg))
                        setDirectory('~');
                    else if (Object.hasOwn(folders, arg)) setDirectory(arg);
                    else output = errors.cd(arg);
                    break;
                case 'echo':
                    output = arg;
                    break;
                case 'mkdir':
                    if (arg) addFolder(arg);
                    else output = errors.mkdir;
                    break;
                case 'sudo':
                    output = errors.sudo;
                    break;
                case 'fastfetch':
                case 'neofetch':
                    output = <Fastfetch />;
                    break;
                default:
                    output = errors.unknown(name);
            }
        }
        print({ directory, command: raw, output });
    }

    function keys(event) {
        const field = event.currentTarget;
        if (event.ctrlKey && event.key === 'l') {
            event.preventDefault();
            setRows([]);
            return;
        }
        // Ctrl+C abandons the line, unless something in it is selected to copy.
        if (event.ctrlKey && event.key === 'c' && field.selectionStart === field.selectionEnd) {
            event.preventDefault();
            print({ directory, command: `${command}^C` });
            type('');
            return;
        }
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowUp' ? -1 : 1;
        const length = history.current.length;
        if (historyIndex.current === length && direction < 0)
            savedDraft.current = command;
        historyIndex.current = Math.min(
            length,
            Math.max(0, historyIndex.current + direction),
        );
        type(history.current[historyIndex.current] ?? savedDraft.current);
    }

    return (
        <div
            className="arch-terminal"
            onClick={() => {
                if (!String(getSelection())) input.current.focus({ preventScroll: true });
            }}
        >
            <div role="log" aria-label="Terminal output">
                {rows.map((row, index) => (
                    <div key={index} className="arch-terminal-row">
                        {row.command !== undefined && (
                            <div>
                                {promptFor(row.directory)} {row.command}
                            </div>
                        )}
                        {row.output && <div>{row.output}</div>}
                    </div>
                ))}
            </div>
            <form className="arch-terminal-line" onSubmit={execute}>
                <span aria-hidden="true">
                    {promptFor(directory)} {command.slice(0, caret)}
                    <span className="arch-terminal-cursor" data-focused={focused || undefined}>
                        {command[caret] ?? ' '}
                    </span>
                    {command.slice(caret + 1)}
                </span>
                <input
                    ref={input}
                    aria-label="Terminal command"
                    value={command}
                    onChange={(event) => {
                        setCommand(event.target.value);
                        setCaret(event.target.selectionStart);
                    }}
                    onSelect={(event) => setCaret(event.target.selectionStart)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onKeyDown={keys}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="none"
                    enterKeyHint="go"
                />
            </form>
        </div>
    );
}

export const displayTerminal = (addFolder, openApp, setTitle) => (
    <Terminal
        addFolder={addFolder}
        openApp={openApp}
        setTitle={setTitle}
        closeApp={() => document.getElementById('close-terminal')?.click()}
        active
    />
);
