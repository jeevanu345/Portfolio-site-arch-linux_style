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

test('the live cluster and TapCart repository are available without network data', async () => {
  const {readFile} = await import('node:fs/promises');
  const projects = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url)));
  assert.equal(projects.find(p => p.slug === 'raftkv').demo_url, 'https://raftkv.app');
  assert.equal(projects.find(p => p.slug === 'tapcart').github_url, 'https://github.com/jeevanu345/TapCart');
});

test('desktop URLs open only known local applications', async () => {
  const { initialApp } = await import('../lib/launch.mjs');
  const apps = [{id:'projects'}, {id:'vscode'}, {id:'github',isExternalApp:true}, {id:'hidden',disabled:true}];
  assert.equal(initialApp('?app=projects', apps), 'projects');
  assert.equal(initialApp('?app=vscode&repo=regular', apps), 'vscode');
  for (const query of ['', '?app=hidden', '?app=github', '?app=constructor']) {
    assert.equal(initialApp(query, apps), null);
  }
});

test('the editor uses the available desktop and restores within small screens', async () => {
  const { startWindow } = await import('../lib/window-geometry.mjs');
  const editor = startWindow('vscode', desktop);
  assert.ok(editor.width > 850 && editor.x + editor.width <= desktop.width);
  assert.deepEqual(startWindow('projects',{width:375,height:660}),{x:0,y:0,width:375,height:660});
});
