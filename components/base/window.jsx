import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clampWindow, snapWindow } from '../../lib/window-geometry.mjs';

export default function Window({ app, active, hidden, compact, layer, focusWindow, close, minimize, children }) {
    const frame = useRef(null);
    const title = useRef(null);
    const bounds = useRef(null);
    const gesture = useRef(null);
    const paint = useRef(0);
    const layoutAnimation = useRef(null);
    const initialLayer = useRef(layer);
    const menu = useRef(null);
    const [geometry, setGeometry] = useState(null);
    const [mode, setMode] = useState(null);
    const restoreGeometry = useRef(null);
    const focused = useRef(false);

    useLayoutEffect(() => {
        const parent = frame.current.parentElement;
        const measure = () => {
            const { clientWidth: width, clientHeight: height } = parent;
            if (!width || !height) return;
            bounds.current = { width, height };
            setGeometry(previous => clampWindow(previous || {
                x: 30 + initialLayer.current * 24, y: 32 + initialLayer.current * 22, width: Math.round(width * .66), height: Math.round(height * .76),
            }, bounds.current));
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(parent);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        if (active && !hidden && !focused.current && !frame.current.contains(document.activeElement)) {
            title.current?.focus({ preventScroll: true });
        }
        focused.current = active && !hidden;
    }, [active, hidden]);

    useEffect(() => () => {
        cancelAnimationFrame(paint.current);
        layoutAnimation.current?.cancel();
    }, []);

    function applyRect(rect) {
        if (!frame.current || !rect) return;
        frame.current.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0)`;
        frame.current.style.width = `${rect.width}px`;
        frame.current.style.height = `${rect.height}px`;
    }

    useLayoutEffect(() => {
        if (!compact && bounds.current && !gesture.current) {
            applyRect(mode ? snapWindow(mode, bounds.current) : geometry);
        }
    }, [compact, geometry, mode]);

    function setLayout(nextMode) {
        if (!bounds.current) return;
        if (mode === null) restoreGeometry.current = geometry;
        const next = nextMode ? snapWindow(nextMode, bounds.current)
            : clampWindow(restoreGeometry.current || geometry, bounds.current);
        const surface = frame.current.firstElementChild;
        const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
            frame.current.closest('[data-motion]').dataset.motion !== 'reduced';
        const before = motionAllowed ? surface.getBoundingClientRect() : null;
        layoutAnimation.current?.cancel();
        applyRect(next);
        if (before && surface.animate && next.width && next.height) {
            const after = frame.current.getBoundingClientRect();
            layoutAnimation.current = surface.animate([
                { transformOrigin: 'top left', transform: `translate(${before.x - after.x}px, ${before.y - after.y}px) scale(${before.width / after.width}, ${before.height / after.height})` },
                { transformOrigin: 'top left', transform: 'none' },
            ], { duration: 175, easing: 'cubic-bezier(.23, 1, .32, 1)' });
        }
        setMode(nextMode);
        if (nextMode === null) setGeometry(next);
        if (menu.current?.open) {
            menu.current.open = false;
            menu.current.querySelector('summary')?.focus();
        }
    }

    function begin(event, type) {
        if (compact || mode || event.button !== 0 || !bounds.current || !geometry) return;
        layoutAnimation.current?.cancel();
        event.currentTarget.setPointerCapture(event.pointerId);
        gesture.current = { type, start: geometry, next: geometry, x: event.clientX, y: event.clientY };
    }

    function move(event) {
        const drag = gesture.current;
        if (!drag) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        const { start } = drag;
        const proposed = drag.type === 'move'
            ? { ...start, x: start.x + dx, y: start.y + dy }
            : { ...start, width: Math.min(bounds.current.width - start.x, start.width + dx), height: Math.min(bounds.current.height - start.y, start.height + dy) };
        drag.next = clampWindow(proposed, bounds.current);
        if (paint.current) return;
        paint.current = requestAnimationFrame(() => {
            paint.current = 0;
            applyRect(gesture.current?.next);
        });
    }

    function finish(event) {
        const drag = gesture.current;
        if (!drag) return;
        cancelAnimationFrame(paint.current);
        paint.current = 0;
        gesture.current = null;
        const next = event.type === 'pointerup' ? drag.next : drag.start;
        applyRect(next);
        setGeometry(next);
    }

    const pointerHandlers = { onPointerMove: move, onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish };

    return (
        <div ref={frame} id={app.id} className={`arch-window main-window ${compact ? 'arch-window-compact' : ''}`}
            hidden={hidden} data-active={active} style={{ zIndex: layer + 1 }}
            onPointerDown={() => !active && focusWindow(app.id)}
            onFocusCapture={() => !active && focusWindow(app.id)}
            onKeyDown={event => {
                if (event.key === 'Escape' && active && !event.defaultPrevented && !event.nativeEvent.isComposing &&
                    !event.target.closest('input, textarea, select, [contenteditable]')) close(app.id);
            }}>
            <section className="arch-window-surface" role="region" aria-labelledby={`title-${app.id}`}>
                <header className="arch-window-header">
                    {compact && <button type="button" className="arch-back" onClick={() => close(app.id)}>‹ Back</button>}
                    <div className="arch-window-grip" onPointerDown={event => begin(event, 'move')}
                        onDoubleClick={() => !compact && setLayout(mode === 'max' ? null : 'max')} {...pointerHandlers}>
                        <img width="18" height="18" src={app.icon} alt="" />
                        <h2 ref={title} tabIndex={-1} id={`title-${app.id}`}>{app.title}</h2>
                    </div>
                    {!compact && (
                        <div className="arch-window-actions">
                            <details ref={menu} className="arch-window-menu" onKeyDown={event => {
                                if (event.key === 'Escape' && menu.current?.open) {
                                    event.stopPropagation();
                                    menu.current.open = false;
                                    menu.current.querySelector('summary')?.focus();
                                }
                            }}>
                                <summary aria-label="Window layout" title="Window layout">▤</summary>
                                <div>
                                    <button type="button" onClick={() => setLayout('left')}>Snap left</button>
                                    <button type="button" onClick={() => setLayout('right')}>Snap right</button>
                                    <button type="button" onClick={() => setLayout(null)}>Restore size</button>
                                </div>
                            </details>
                            <button type="button" aria-label="Minimize window" title="Minimize" onClick={() => minimize(app.id)}>−</button>
                            <button type="button" aria-label={mode === 'max' ? 'Restore window' : 'Maximize window'}
                                title={mode === 'max' ? 'Restore' : 'Maximize'} onClick={() => setLayout(mode === 'max' ? null : 'max')}>□</button>
                            <button type="button" id={`close-${app.id}`} aria-label={`Close ${app.title}`} title="Close"
                                onClick={() => close(app.id)}>×</button>
                        </div>
                    )}
                </header>
                <div className="arch-window-content">{children}</div>
                {!compact && !mode && (
                    <div className="arch-resize-handle" aria-hidden="true" onPointerDown={event => begin(event, 'resize')} {...pointerHandlers} />
                )}
            </section>
        </div>
    );
}
