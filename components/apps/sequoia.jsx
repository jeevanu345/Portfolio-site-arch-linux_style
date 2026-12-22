import React, { useEffect, useRef, useState } from 'react';
import { readPreference, writePreference } from '../../lib/preferences';

const historyKey = 'portfolio-sequoia-v2';
const maxLength = 4000;
const maxMessages = 20;
const prompts = ['What has Jeevan built?', 'How does TapCart work?', 'Where can I find RaftKV?'];

function readHistory() {
    try {
        const session = JSON.parse(readPreference(historyKey) || '{}');
        if (Date.now() - session.savedAt > 30 * 86400000 || !Array.isArray(session.messages)) return [];
        return session.messages.filter(message =>
            ['user', 'assistant'].includes(message?.role) &&
            typeof message.content === 'string' && message.content.length <= maxLength
        ).slice(-maxMessages);
    } catch {
        return [];
    }
}

export default function SequoiaAI({ active }) {
    const [messages, setMessages] = useState(readHistory);
    const [query, setQuery] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const request = useRef(null);
    const log = useRef(null);
    const follow = useRef(true);

    useEffect(() => () => request.current?.abort(), []);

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
    }, [messages, pending]);

    function save(next) {
        setMessages(next);
        writePreference(historyKey, JSON.stringify({ messages: next, savedAt: Date.now() }));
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
        setQuery('');
        if (!retry) save(conversation);
        const timeout = setTimeout(() => controller.abort(), 45000);
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                signal: controller.signal,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: conversation }),
            });
            if (!response.ok) throw new Error('Chat unavailable');
            const result = await response.json();
            const answer = result?.choices?.[0]?.message?.content;
            if (typeof answer !== 'string' || !answer.trim() || answer.length > maxLength) throw new Error('Invalid response');
            if (request.current === controller) {
                save([...conversation, { role: 'assistant', content: answer }].slice(-maxMessages));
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

    return (
        <div className="arch-chat">
            <p>Ask about Jeevan’s projects, skills, or education. <a href="https://jeevanu.com/projects">Browse project sources</a>.</p>
            <div className="arch-chat-log" ref={log} role="log" aria-label="Conversation" aria-busy={pending}
                onScroll={() => { const el = log.current; follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 70; }}>
                {messages.map(({ role, content }, index) => (
                    <p key={index}><strong>{role === 'user' ? 'You' : 'Sequoia'}</strong><br />{content}</p>
                ))}
                {pending && <p role="status">Preparing a response…</p>}
                {error && <p role="alert">{error}</p>}
            </div>
            {!messages.length && <div className="arch-actions">{prompts.map(prompt => (
                <button key={prompt} type="button" onClick={() => send(prompt)}>{prompt}</button>
            ))}</div>}
            <form className="arch-contact p-0" onSubmit={event => { event.preventDefault(); send(query); }}>
                <label>Your question<textarea value={query} maxLength={maxLength} onChange={event => setQuery(event.target.value)} /></label>
                <div className="arch-actions">
                    <button type="submit" disabled={pending || !query.trim()}>Send</button>
                    {pending && <button type="button" onClick={cancel}>Stop</button>}
                    {!pending && messages.at(-1)?.role === 'user' && (
                        <button type="button" onClick={() => send('', true)}>Retry</button>
                    )}
                    <button type="button" onClick={() => { cancel(); setError(''); setQuery(''); save([]); }}>New chat</button>
                </div>
            </form>
        </div>
    );
}

export const displaySequoia = () => <SequoiaAI active />;
