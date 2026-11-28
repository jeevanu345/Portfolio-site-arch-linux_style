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
