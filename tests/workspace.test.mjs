import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampWindow, snapWindow } from '../lib/window-geometry.mjs';

const desktop = { width: 1000, height: 700 };

test('reflow keeps restored windows completely inside usable bounds', () => {
  assert.deepEqual(clampWindow({ x: 900, y: -15, width: 500, height: 300 }, desktop),
    { x: 500, y: 0, width: 500, height: 300 });
  assert.deepEqual(clampWindow({ x: 0, y: 0, width: 500, height: 400 }, { width: 320, height: 300 }),
    { x: 0, y: 0, width: 320, height: 300 });
});

test('snap halves cover the available desktop even with an odd width', () => {
  assert.deepEqual(snapWindow('right', { width: 1001, height: 700 }),
    { x: 500, y: 0, width: 501, height: 700 });
  assert.deepEqual(snapWindow('max', desktop),
    { x: 0, y: 0, width: 1000, height: 700 });
});
