import React, { useEffect, useRef, useState } from 'react';

const folders = {
    '~': ['books', 'projects', 'skills', 'languages', 'interests'],
    books: ['The Almanack of Naval Ravikant', 'The Magic of Thinking Big'],
    projects: ['raftkv', 'Code-Repair-Agent', 'TapCart'],
    skills: ['Rust', 'Python', 'TypeScript', 'Docker', 'Linux'],
    languages: ['English', 'Hindi', 'Kannada'],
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
    'Portfolio: projects, about, contact\nShell: cd, ls, pwd, echo, clear, exit, mkdir\nApps: code, spotify, chrome, trash, settings';

export default function Terminal({ addFolder, openApp, closeApp, active }) {
    const [directory, setDirectory] = useState('~');
    const [rows, setRows] = useState([]);
    const [command, setCommand] = useState('');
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

    function execute(event) {
        event.preventDefault();
        const raw = command.trim();
        if (!raw) return;
        const [name, ...args] = raw.split(/\s+/);
        const arg = args.join(' ');
        history.current = [...history.current, raw].slice(-100);
        historyIndex.current = history.current.length;
        savedDraft.current = '';
        setCommand('');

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
                        ? folders[path].join('  ')
                        : `ls: ${path}: No such directory`;
                    break;
                }
                case 'cd':
                    if (!arg || ['~', '..', '../'].includes(arg))
                        setDirectory('~');
                    else if (Object.hasOwn(folders, arg)) setDirectory(arg);
                    else output = `cd: ${arg}: No such directory`;
                    break;
                case 'echo':
                    output = arg;
                    break;
                case 'mkdir':
                    if (arg) addFolder(arg);
                    else output = 'mkdir: missing folder name';
                    break;
                case 'sudo':
                    output =
                        'This is a simulated terminal. Try help to see available commands.';
                    break;
                default:
                    output = `${name}: command not found. Type help for available commands.`;
            }
        }
        setRows((previous) =>
            [...previous, { directory, command: raw, output }].slice(-100),
        );
    }

    function recall(event) {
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
        setCommand(history.current[historyIndex.current] ?? savedDraft.current);
    }

    const prompt = (path) => (
        <span className="arch-terminal-prompt" aria-hidden="true">
            jeevan@linux:{path}$
        </span>
    );
    return (
        <div className="arch-terminal">
            <p>
                Type <code>help</code> for available commands.
            </p>
            <div role="log" aria-label="Terminal output">
                {rows.map((row, index) => (
                    <div key={index} className="arch-terminal-row">
                        <div>
                            {prompt(row.directory)} {row.command}
                        </div>
                        {row.output && <p>{row.output}</p>}
                    </div>
                ))}
            </div>
            <form onSubmit={execute}>
                {prompt(directory)}
                <input
                    ref={input}
                    aria-label="Terminal command"
                    value={command}
                    onChange={(event) => setCommand(event.target.value)}
                    onKeyDown={recall}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="none"
                    enterKeyHint="go"
                />
            </form>
        </div>
    );
}

export const displayTerminal = (addFolder, openApp) => (
    <Terminal
        addFolder={addFolder}
        openApp={openApp}
        closeApp={() => document.getElementById('close-terminal')?.click()}
        active
    />
);
