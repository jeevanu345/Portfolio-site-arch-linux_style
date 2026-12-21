export function clampWindow(rect, bounds) {
    const width = Math.min(bounds.width, Math.max(Math.min(320, bounds.width), rect.width));
    const height = Math.min(bounds.height, Math.max(Math.min(225, bounds.height), rect.height));
    return {
        x: Math.max(0, Math.min(rect.x, bounds.width - width)),
        y: Math.max(0, Math.min(rect.y, bounds.height - height)),
        width,
        height,
    };
}

export function snapWindow(mode, { width, height }) {
    if (mode === 'max') return { x: 0, y: 0, width, height };
    const half = Math.floor(width / 2);
    return mode === 'left'
        ? { x: 0, y: 0, width: half, height }
        : { x: half, y: 0, width: width - half, height };
}

export function startWindow(id, bounds) {
    if (bounds.width < 700) return snapWindow('max', bounds);
    const wide = id === 'vscode';
    const width = wide ? bounds.width - 110 : Math.min(940, bounds.width * .7);
    const height = wide ? bounds.height - 42 : Math.min(770, bounds.height * .84);
    return clampWindow({
        x: Math.max(80, (bounds.width - width) / 2),
        y: (bounds.height - height) / 2,
        width, height,
    }, bounds);
}
