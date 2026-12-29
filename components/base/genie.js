import { genieWhole } from '../../lib/genie.mjs';

const DURATION = 520;

const clip = (points) =>
    `polygon(${points.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(',')})`;

// Where the app's dock or panel button sits, measured as if a tucked dock were showing.
function dockIcon(desktop, id) {
    const button = desktop.querySelector(`[data-dock="${id}"]`);
    const dock = button?.closest('.dock-wrap, .kde-panel');
    if (!dock) {
        return {
            side: 'bottom',
            icon: { x: desktop.clientWidth / 2 - 16, y: desktop.clientHeight - 32, width: 32, height: 32 },
        };
    }
    const image = (button.querySelector('img') || button).getBoundingClientRect();
    const frame = dock.getBoundingClientRect();
    return {
        side: frame.width > frame.height ? 'bottom' : 'left',
        icon: {
            x: dock.offsetLeft + image.left - frame.left,
            y: dock.offsetTop + image.top - frame.top,
            width: image.width,
            height: image.height,
        },
    };
}

// Draws one window travelling to (1) or from (0) its dock button. Reversible mid-flight.
// The live window itself is moved and clipped: nothing is copied, so every app behaves alike.
export function createGenie({ node, id, rect, from, onDone }) {
    const desktop = node.closest('.window-parent');
    const area = node.parentElement;
    const view = {
        x: area.offsetLeft + rect.x,
        y: area.offsetTop + rect.y,
        width: rect.width,
        height: rect.height,
    };
    desktop.dataset.genie = 'moving';
    const { side, icon } = dockIcon(desktop, id);
    node.style.transformOrigin = `${-area.offsetLeft}px ${-area.offsetTop}px`;
    node.dataset.genie = 'moving';

    let progress = from;
    let goal = from;
    let last = 0;
    let request = 0;

    function paint() {
        const shape = genieWhole(progress, view, icon, side);
        node.style.translate = `${shape.tx}px ${shape.ty}px`;
        node.style.scale = `${shape.sx} ${shape.sy}`;
        node.style.clipPath = clip(shape.polygon);
        // Melt into the icon over the last stretch instead of covering it.
        node.style.opacity = 1 - 0.7 * Math.max(0, (progress - 0.8) / 0.2);
    }

    function stop() {
        cancelAnimationFrame(request);
        for (const property of ['translate', 'scale', 'clipPath', 'opacity', 'transformOrigin']) {
            node.style[property] = '';
        }
        // Back on screen: register that with transitions still off, so nothing fades in twice.
        if (progress === 0) {
            node.dataset.genie = 'settled';
            void getComputedStyle(node).opacity;
        }
        delete node.dataset.genie;
        if (!desktop.querySelector('.main-window[data-genie]')) delete desktop.dataset.genie;
    }

    function tick(now) {
        const step = last ? (now - last) / DURATION : 0;
        last = now;
        progress = goal > progress ? Math.min(goal, progress + step) : Math.max(goal, progress - step);
        paint();
        if (progress !== goal) {
            request = requestAnimationFrame(tick);
            return;
        }
        stop();
        onDone();
    }

    paint();
    return {
        stop,
        toward(next) {
            goal = next;
            cancelAnimationFrame(request);
            last = 0;
            request = requestAnimationFrame(tick);
        },
    };
}
