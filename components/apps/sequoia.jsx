import React, { useEffect, useRef, useState } from 'react';
import { maxLength, maxMessages, readHistory, saveHistory } from '../../lib/chat-history.mjs';
import { replyParts } from '../../lib/reply.mjs';
import { commands, matchCommands } from '../../lib/sequoia-cli.mjs';

const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';

// The line shown while a question is being answered.
function Working() {
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick((value) => value + 1), 100);
        return () => clearInterval(timer);
    }, []);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (
        <p role="status" className="chat-typing">
            <span className="sr-only">Preparing a response…</span>
            <span aria-hidden="true">
                <b className="cli-accent">{still ? '•' : frames[tick % frames.length]}</b> Working… <span className="cli-dim">({Math.floor(tick / 10)}s · esc to interrupt)</span>
            </span>
        </p>
    );
}

// A reply that has just arrived writes itself out. The whole text is on the page from the start.
function ReplyText({ text, onDone }) {
    return replyParts(text).map(({ part, delay, last }, index) => delay === undefined ? part : (
        <span key={index} className="reply-word" style={{ animationDelay: `${delay}ms` }} onAnimationEnd={last ? onDone : undefined}>{part}</span>
    ));
}

export default function SequoiaAI({ active }) {
    const [messages, setMessages] = useState(readHistory);
    const [query, setQuery] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [stored, setStored] = useState(true);
    // Only the reply that has just arrived moves; earlier ones stay still.
    const [fresh, setFresh] = useState(null);
    const [caret, setCaret] = useState(0);
    const [focused, setFocused] = useState(false);
    const [picked, setPicked] = useState(0);
    const [notice, setNotice] = useState('');
    const composer = useRef(null);
    const request = useRef(null);
    const log = useRef(null);
    const follow = useRef(messages.length > 0);
    const recalled = useRef(-1);
    const menu = matchCommands(query);

    useEffect(() => () => {
        request.current?.abort();
        request.current = null;
    }, []);

    function cancel() {
        request.current?.abort();
        request.current = null;
        setPending(false);
    }

    useEffect(() => {
        if (!active) cancel();
    }, [active]);

    useEffect(() => {
        if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
    }, [messages, pending, notice, error, query]);

    function save(next) {
        setMessages(next);
        setStored(saveHistory(next));
    }

    async function send(text, retry = false) {
        if (request.current) return;
        const content = text.trim();
        if (!retry && (!content || content.length > maxLength)) return;
        const conversation = retry ? messages : [...messages, { role: 'user', content }].slice(-maxMessages);
        if (conversation.at(-1)?.role !== 'user') return;
        const controller = new AbortController();
        request.current = controller;
        follow.current = true;
        setPending(true);
        setError('');
        setNotice('');
        if (!retry) type('');
        if (!retry) save(conversation);
        const timeout = setTimeout(() => controller.abort(), 45000);
        try {
            const turns = conversation.slice(-11);
            if (turns[0].role === 'assistant') turns.shift();
            const response = await fetch('/api/chat', {
                method: 'POST',
                signal: controller.signal,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: turns }),
            });
            if (response.status === 429) {
                if (request.current === controller) setError('Please wait a minute before asking again.');
                return;
            }
            if (!response.ok) throw new Error('Chat unavailable');
            const result = await response.json();
            const answer = result?.choices?.[0]?.message?.content;
            if (typeof answer !== 'string' || !answer.trim() || answer.length > maxLength) throw new Error('Invalid response');
            if (request.current === controller) {
                const reply = { role: 'assistant', content: answer };
                setFresh(reply);
                save([...conversation, reply].slice(-maxMessages));
            }
        } catch {
            if (request.current === controller) setError('Sequoia couldn’t respond. You can retry or browse the projects directly.');
        } finally {
            clearTimeout(timeout);
            if (request.current === controller) {
                request.current = null;
                setPending(false);
            }
        }
    }

    function type(value) {
        setQuery(value);
        setCaret(value.length);
        setPicked(0);
    }

    function newChat() {
        cancel();
        setError('');
        setNotice('');
        type('');
        follow.current = false;
        save([]);
        composer.current?.focus({ preventScroll: true });
    }

    function run(command) {
        if (command.ask && pending) return;
        type('');
        follow.current = true;
        if (command.ask) send(command.ask);
        else if (command.name === '/clear') newChat();
        else if (command.name === '/help') setNotice('help');
        else if (command.name === '/sources') window.open(command.url, '_blank', 'noopener');
        else if (messages.at(-1)?.role === 'user') send('', true);
        else setNotice('Nothing to retry.');
    }

    function submit() {
        const content = query.trim();
        recalled.current = -1;
        if (menu.length) run(menu[Math.min(picked, menu.length - 1)]);
        else if (/^\/\S*$/.test(content)) {
            type('');
            follow.current = true;
            setNotice(`Unknown command: ${content}. Type /help for the list.`);
        } else send(query);
    }

    function keys(event) {
        const field = event.currentTarget;
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            submit();
        } else if (event.key === 'Escape' && (pending || query)) {
            event.stopPropagation();
            if (pending) {
                cancel();
                setNotice('Interrupted. Type /retry to ask again.');
            } else type('');
        } else if (event.ctrlKey && event.key === 'l') {
            event.preventDefault();
            newChat();
        } else if (event.ctrlKey && event.key === 'c' && field.selectionStart === field.selectionEnd) {
            event.preventDefault();
            type('');
        } else if (menu.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
            event.preventDefault();
            setPicked((picked + (event.key === 'ArrowUp' ? menu.length - 1 : 1)) % menu.length);
        } else if (menu.length && event.key === 'Tab' && !event.shiftKey && query !== menu[picked].name) {
            event.preventDefault();
            type(menu[picked].name);
        } else if (['ArrowUp', 'ArrowDown'].includes(event.key) && (!query || recalled.current >= 0)) {
            const asked = messages.filter((message) => message.role === 'user').reverse();
            const next = Math.max(-1, Math.min(asked.length - 1, recalled.current + (event.key === 'ArrowUp' ? 1 : -1)));
            event.preventDefault();
            recalled.current = next;
            type(asked[next]?.content ?? '');
        }
    }

    return (
        <div className="sequoia-cli" ref={log}
            onScroll={() => { const el = log.current; follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 70; }}
            onClick={(event) => {
                if (!event.target.closest('a, button') && !String(getSelection())) composer.current.focus({ preventScroll: true });
            }}>
            <header className="cli-welcome">
                <p><b className="cli-accent">&gt;_</b> <b>Sequoia AI</b></p>
                <p className="cli-dim">Jeevan U’s portfolio assistant</p>
                <p><span className="cli-dim">directory:</span> ~/portfolio</p>
            </header>
            <div className="cli-tips">
                <p className="cli-dim">Ask about Jeevan’s projects, skills or education, or run a command:</p>
                {commands.filter((command) => command.ask).map((command) => (
                    <button key={command.name} type="button" className="cli-command" onClick={() => run(command)}>
                        <b>{command.name}</b><span>{command.help}</span>
                    </button>
                ))}
                <p className="cli-dim">/help lists the rest · <a href="https://jeevanu.com/projects" target="_blank" rel="noreferrer">project sources</a></p>
            </div>
            <div role="log" aria-label="Conversation" aria-busy={pending}>
                {messages.map((message, index) => message.role === 'user' ? (
                    <p key={index} className="cli-user"><span aria-hidden="true">›</span><span><span className="sr-only">You: </span>{message.content}</span></p>
                ) : (
                    <p key={index} className="cli-reply"><span aria-hidden="true" className="cli-accent">●</span><span>
                        <span className="sr-only">Sequoia: </span>
                        {message === fresh ? <ReplyText text={message.content} onDone={() => setFresh(null)} /> : message.content}
                    </span></p>
                ))}
                {notice === 'help' ? (
                    <div className="cli-note">
                        {commands.map((command) => <p key={command.name}><b>{command.name}</b><span>{command.help}</span></p>)}
                        <p className="cli-dim">enter sends · shift+enter adds a line · esc interrupts · ↑ recalls</p>
                    </div>
                ) : notice && <p className="cli-note cli-dim" role="status">⎿ {notice}</p>}
                {pending && <Working />}
                {error && <p role="alert" className="cli-error">⎿ {error} Type /retry to ask again.</p>}
            </div>
            <form className="cli-composer" data-focused={focused || undefined} onSubmit={(event) => { event.preventDefault(); submit(); }}>
                <span aria-hidden="true">›</span>
                <div className="cli-line">
                    <span aria-hidden="true">
                        {query.slice(0, caret)}
                        <span className="arch-terminal-cursor" data-focused={focused || undefined}>{query[caret] && query[caret] !== '\n' ? query[caret] : ' '}</span>
                        {query[caret] === '\n' && '\n'}
                        {query.slice(caret + 1)}
                        {!query && <span className="cli-dim">Ask about Jeevan, or type / for commands</span>}
                    </span>
                    <textarea ref={composer} aria-label="Message Sequoia AI" rows={1} value={query} maxLength={maxLength}
                        onChange={(event) => { recalled.current = -1; follow.current = true; setQuery(event.target.value); setCaret(event.target.selectionStart); setPicked(0); }}
                        onSelect={(event) => setCaret(event.target.selectionStart)}
                        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                        onKeyDown={keys} enterKeyHint="send" />
                </div>
            </form>
            {menu.length > 0 && (
                <div className="cli-menu">
                    {menu.map((command, index) => (
                        <button key={command.name} type="button" className="cli-command" data-picked={index === picked || undefined}
                            onMouseDown={(event) => event.preventDefault()} onClick={() => run(command)}>
                            <b>{command.name}</b><span>{command.help}</span>
                        </button>
                    ))}
                </div>
            )}
            <footer className="cli-footer">
                <button type="button" onClick={submit} disabled={pending || !query.trim()}>⏎ send</button>
                {pending && <button type="button" onClick={() => { cancel(); setNotice('Interrupted. Type /retry to ask again.'); }}>esc stop</button>}
                {!pending && messages.at(-1)?.role === 'user' && <button type="button" onClick={() => send('', true)}>/retry</button>}
                <button type="button" onClick={newChat}>/clear new chat</button>
                <small>{stored ? 'Chat stays in this tab until you close it or start a new chat.' : 'Storage unavailable. Chat lasts until you leave.'}</small>
            </footer>
        </div>
    );
}

export const displaySequoia = () => <SequoiaAI active />;
