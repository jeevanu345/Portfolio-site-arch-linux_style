import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Draggable from 'react-draggable';
import { Copy, Minus, Square, X } from 'lucide-react';
import Settings from '../apps/settings';
import { displayTerminal } from '../apps/terminal';
import { createGenie } from './genie';
import {
    clampWindow,
    snapWindow,
    startWindow,
} from '../../lib/window-geometry.mjs';

export default function Window({
    id,
    title,
    screen,
    addFolder,
    openApp,
    changeBackgroundImage,
    bg_image_name,
    isFocused,
    minimized,
    focus,
    closed,
    hasMinimised,
    hideSideBar,
}) {
    const node = useRef(null);
    const [bounds, setBounds] = useState({
        width: innerWidth,
        height: innerHeight,
    });
    const [restore, setRestore] = useState(() => startWindow(id, bounds));
    const [max, setMax] = useState(false);
    const [closing, setClosing] = useState(false);
    // A terminal names its window after the folder it is in.
    const [heading, setHeading] = useState(null);
    const mobile = bounds.width < 700;
    const full = mobile || max;
    const rect = full
        ? snapWindow('max', bounds)
        : clampWindow(restore, bounds);

    useLayoutEffect(() => {
        const parent = node.current.parentElement;
        const measure = () =>
            setBounds({
                width: parent.clientWidth,
                height: parent.clientHeight,
            });
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(parent);
        return () => observer.disconnect();
    }, []);

    const genie = useRef(null);
    const wasMinimized = useRef(false);
    useLayoutEffect(() => {
        const away = Boolean(minimized);
        if (away === wasMinimized.current) return;
        wasMinimized.current = away;
        if (!genie.current) {
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            genie.current = createGenie({
                node: node.current,
                id,
                rect,
                from: away ? 0 : 1,
                onDone: () => {
                    genie.current = null;
                },
            });
        }
        genie.current.toward(away ? 1 : 0);
    }, [minimized]);
    useEffect(() => () => genie.current?.stop(), []);

    useEffect(() => {
        if (!closing) return;
        const timer = setTimeout(
            () => closed(id),
            matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 170,
        );
        return () => clearTimeout(timer);
    }, [closing, closed, id]);

    useEffect(() => {
        if (!isFocused || minimized) return;
        hideSideBar(id, !mobile && (full || rect.x < 68));
        if (!node.current.contains(document.activeElement)) {
            (
                // Not on phones for Sequoia, where the keyboard would cover its welcome.
                node.current.querySelector(mobile ? '.arch-terminal input' : '.arch-terminal input, .sequoia-cli textarea') ||
                node.current
            ).focus({ preventScroll: true });
        }
    }, [isFocused, minimized, full, id, mobile, rect.x, hideSideBar]);

    function resize(event) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const { left, top } = node.current.getBoundingClientRect();
        setRestore(
            clampWindow(
                {
                    ...rect,
                    width: Math.min(
                        bounds.width - rect.x,
                        event.clientX - left + 6,
                    ),
                    height: Math.min(
                        bounds.height - rect.y,
                        event.clientY - top + 6,
                    ),
                },
                bounds,
            ),
        );
    }
    const Screen = screen;
    const body =
        id === 'settings' ? (
            <Settings
                changeBackgroundImage={changeBackgroundImage}
                currBgImgName={bg_image_name}
            />
        ) : id === 'terminal' ? (
            displayTerminal(addFolder, openApp, setHeading)
        ) : (
            <Screen openApp={openApp} />
        );
    return (
        <Draggable
            nodeRef={node}
            disabled={full}
            handle=".title-bar"
            cancel="button"
            position={{ x: rect.x, y: rect.y }}
            bounds="parent"
            onStop={(_, { x, y }) => setRestore({ ...rect, x, y })}
        >
            <section
                ref={node}
                id={id}
                tabIndex={-1}
                aria-label={title}
                className={[
                    'main-window',
                    isFocused ? 'focused' : '',
                    full ? 'maximized' : '',
                    minimized ? 'minimized' : '',
                    closing ? 'closing' : '',
                ].join(' ')}
                style={{
                    width: rect.width,
                    height: rect.height,
                    // Draggable places the window with a transform, so scaling must pivot there.
                    '--pivot': `${rect.x + rect.width / 2}px ${rect.y + rect.height / 2}px`,
                }}
                onPointerDownCapture={() => {
                    if (!isFocused) focus(id);
                }}
                onFocus={() => {
                    if (!isFocused) focus(id);
                }}
            >
                <div
                    className="title-bar"
                    onDoubleClick={(e) => {
                        if (!mobile && !e.target.closest('button'))
                            setMax(!max);
                    }}
                >
                    <span>{id === "gedit" ? "Write — Thunderbird" : heading ?? title}</span>
                    <div>
                        <button
                            aria-label="Minimize"
                            onClick={() => hasMinimised(id)}
                        >
                            <Minus />
                        </button>
                        {!mobile && (
                            <button
                                aria-label={max ? 'Restore' : 'Maximize'}
                                onClick={() => setMax(!max)}
                            >
                                {max ? <Copy /> : <Square />}
                            </button>
                        )}
                        <button
                            aria-label="Close"
                            id={'close-' + id}
                            onClick={() => setClosing(true)}
                        >
                            <X />
                        </button>
                    </div>
                </div>
                <div className="windowMainScreen window-body">{body}</div>
                {!full && (
                    <div
                        className="window-grip"
                        onPointerDown={(e) =>
                            e.currentTarget.setPointerCapture(e.pointerId)
                        }
                        onPointerMove={resize}
                    />
                )}
            </section>
        </Draggable>
    );
}
