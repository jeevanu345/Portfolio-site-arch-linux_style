import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';
import { genieWhole } from '../lib/genie.mjs';

const view = { x: 200, y: 80, width: 800, height: 500 };
const docks = {
  left: { x: 8, y: 300, width: 32, height: 32 },
  bottom: { x: 120, y: 700, width: 32, height: 32 },
};
const near = (a, b, note) => assert.ok(Math.abs(a - b) < 1e-6, `${note}: ${a} != ${b}`);
const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');

// translate and scale apply outside the window's own position
const onScreen = (shape) => shape.polygon.map(([x, y]) =>
  [shape.tx + shape.sx * (view.x + x), shape.ty + shape.sy * (view.y + y)]);

for (const [side, icon] of Object.entries(docks)) {
  const cross = side === 'left' ? 1 : 0;

  test(`${side}: the window starts untouched and ends inside its icon`, () => {
    const start = genieWhole(0, view, icon, side);
    near(start.sx, 1, 'sx'); near(start.sy, 1, 'sy'); near(start.tx, 0, 'tx'); near(start.ty, 0, 'ty');
    for (const [x, y] of onScreen(genieWhole(1, view, icon, side))) {
      assert.ok(x >= icon.x - 2 && x <= icon.x + icon.width + 2, `x ${x}`);
      assert.ok(y >= icon.y - 2 && y <= icon.y + icon.height + 2, `y ${y}`);
    }
  });

  test(`${side}: the side nearest the dock narrows first, making the funnel`, () => {
    const points = 24;
    const outline = onScreen(genieWhole(0.4, view, icon, side, points));
    const width = (a, b) => Math.abs(outline[a][cross] - outline[b][cross]);
    const far = width(0, outline.length - 1), nearDock = width(points, points + 1);
    assert.ok(nearDock < far * 0.35, `near ${nearDock} far ${far}`);
  });
}

test('every app travels as its one live window, above the dock', async () => {
  const genie = await read('components/base/genie.js');
  assert.doesNotMatch(genie, /cloneNode/);
  const css = await read('styles/index.css');
  const moving = css.match(/\.main-window\[data-genie='moving'\] \{([^}]*)\}/)?.[1] || '';
  assert.ok(Number(moving.match(/z-index: (\d+)/)?.[1]) > 50, 'must sit above the dock and panel');
  assert.match(css, /data-genie='moving'\] \.dock-wrap/);
  assert.match(await read('components/base/window.jsx'), /prefers-reduced-motion: reduce/);
  assert.match(await read('components/base/side_bar_app.jsx'), /data-dock=\{id\}/);
  assert.match(await read('components/screen/kde_panel.jsx'), /data-dock=\{appId\}/);
});

test('opening and closing scale from the window itself, with nothing sliding inside it', async () => {
  const css = await read('styles/index.css');
  assert.match(await read('components/base/window.jsx'), /'--pivot'/);
  assert.match(css, /\.main-window \{[^}]*transform-origin: var\(--pivot\)/);
  assert.doesNotMatch(css.match(/\n\.arch-project \{([^}]*)\}/)[1], /animation/);
  assert.doesNotMatch(css.match(/\n\.about-body \{([^}]*)\}/)[1], /animation/);
  assert.match(css, /\.about-body\[data-switched\]/);
  assert.match(await read('components/apps/jeevan.jsx'), /data-switched=/);
});

test('Settings previews are small images, so its window moves as smoothly as the others', async () => {
    const { wallpapers, previews } = await import('../lib/preferences.js');
    assert.deepEqual(Object.keys(previews), Object.keys(wallpapers));
    for (const src of Object.values(previews)) {
        const { size } = await stat(new URL('../public' + src, import.meta.url));
        assert.ok(size < 80_000, `${src} is ${size} bytes`);
    }
    const settings = await readFile(new URL('../components/apps/settings.jsx', import.meta.url), 'utf8');
    assert.match(settings, /url\(' \+ previews\[key\] \+ '\)/);
});
