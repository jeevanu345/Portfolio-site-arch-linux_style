// The geometry of the genie minimize. "Distance" runs from the window's far side toward the dock:
// downwards for a bottom panel, leftwards for a side dock.
const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
};
const mix = (from, to, t) => from + (to - from) * t;

function axes(view, icon, side) {
    if (side === 'bottom') {
        return {
            length: view.height,
            across: [view.x, view.x + view.width],
            target: [icon.x, icon.x + icon.width],
            enter: Math.max(1, icon.y - view.y),
            exit: icon.y + icon.height - view.y,
        };
    }
    const right = view.x + view.width;
    return {
        length: view.width,
        across: [view.y, view.y + view.height],
        target: [icon.y, icon.y + icon.height],
        enter: Math.max(1, right - (icon.x + icon.width)),
        exit: right - icon.x,
    };
}

// First the sides bend into a funnel reaching the icon, then the window slides down it.
function frame(progress, axis) {
    const bend = ease(progress / 0.45);
    const slide = ease((progress - 0.2) / 0.8);
    return {
        start: mix(0, axis.enter, slide),
        end: mix(axis.length, axis.exit, bend),
        edges(distance) {
            const pull = bend * ease(distance / axis.enter);
            return [
                mix(axis.across[0], axis.target[0], pull),
                mix(axis.across[1], axis.target[1], pull),
            ];
        },
    };
}

// Where to move and scale the live window, and how to clip it, at this point of the funnel.
export function genieWhole(progress, view, icon, side, points = 24) {
    const axis = axes(view, icon, side);
    const { start, end, edges } = frame(progress, axis);
    const steps = Array.from({ length: points + 1 }, (_, i) => {
        const distance = mix(start, end, i / points);
        return { at: (axis.length * i) / points, edges: edges(distance) };
    });
    const low = Math.min(...steps.map((step) => step.edges[0]));
    const high = Math.max(...steps.map((step) => step.edges[1]));
    const across = (high - low) / (axis.across[1] - axis.across[0]);
    const along = (end - start) / axis.length;
    const outline = [
        ...steps.map((step) => [step.at, (step.edges[0] - low) / across]),
        ...steps.reverse().map((step) => [step.at, (step.edges[1] - low) / across]),
    ];
    if (side === 'bottom') {
        return {
            tx: low - across * view.x,
            ty: view.y + start - along * view.y,
            sx: across,
            sy: along,
            polygon: outline.map(([distance, cross]) => [cross, distance]),
        };
    }
    return {
        tx: view.x + view.width - end - along * view.x,
        ty: low - across * view.y,
        sx: along,
        sy: across,
        polygon: outline.map(([distance, cross]) => [axis.length - distance, cross]),
    };
}
