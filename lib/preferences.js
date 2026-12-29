export const wallpapers = {
    dusk: '/images/wallpapers/dusk.png',
    'wall-1': '/images/wallpapers/wall-1.webp',
    'wall-2': '/images/wallpapers/archbtw.png',
    'wall-3': '/images/wallpapers/wall-3.webp',
    'wall-4': '/images/wallpapers/wall-4.webp',
    'wall-5': '/images/wallpapers/wall-5.webp',
    'wall-6': '/images/wallpapers/wall-6.webp',
    'wall-7': '/images/wallpapers/wall-7.webp',
    'wall-8': '/images/wallpapers/wall-8.webp',
};

// Small copies for the Settings grid. Drawing the full-size files there made its window stutter.
export const previews = {
    dusk: '/images/wallpapers/thumbs/dusk.jpg',
    'wall-1': '/images/wallpapers/thumbs/wall-1.jpg',
    'wall-2': '/images/wallpapers/thumbs/wall-2.jpg',
    'wall-3': '/images/wallpapers/thumbs/wall-3.jpg',
    'wall-4': '/images/wallpapers/thumbs/wall-4.jpg',
    'wall-5': '/images/wallpapers/thumbs/wall-5.jpg',
    'wall-6': '/images/wallpapers/thumbs/wall-6.jpg',
    'wall-7': '/images/wallpapers/thumbs/wall-7.jpg',
    'wall-8': '/images/wallpapers/thumbs/wall-8.jpg',
};

export function readPreference(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}

export function writePreference(key, value) {
    try { localStorage.setItem(key, value); } catch {}
}
