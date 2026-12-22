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

test('RaftKV and the TapCart repository are available without network data', async () => {
  const {readFile} = await import('node:fs/promises');
  const projects = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url)));
  const raft = projects.find(p => p.slug === 'raftkv');
  assert.equal(raft.title, 'RaftKV');
  assert.equal(raft.github_url, 'https://github.com/jeevanu345/raftkv');
  assert.equal(raft.caseStudy, undefined);
  assert.doesNotMatch(raft.tagline, /write|node|replica|consensus|server/i);
  assert.equal(raft.demo_url, 'https://raftkv.app');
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

test('Chrome starts fresh and distinguishes searches from web addresses', async () => {
  const { navigate } = await import('../lib/chrome.mjs');
  assert.equal(navigate('www.googlechrome.com'), null);
  assert.equal(navigate('https://www.google.com/'), null);
  assert.equal(navigate('  '), null);
  assert.equal(navigate('raftkv.app'), 'https://raftkv.app/');
  assert.equal(navigate('Rust & C++'), 'https://www.google.com/search?q=Rust%20%26%20C%2B%2B');
  assert.match(navigate('javascript:alert(0)'), /^https:\/\/www.google.com\/search/);
  assert.ok(navigate('https://example.com/google.com').includes('example.com'));
});

test('the desktop bio focuses on education and personal projects', async () => {
  const {readFile} = await import('node:fs/promises');
  const bio = await readFile(new URL('../components/apps/jeevan.jsx', import.meta.url),'utf8');
  assert.doesNotMatch(bio, /<h3>Experience|\bintern(ship)?\b|employment/i);
  assert.match(bio, /Education/);
});

test('session, repository and source file controls keep selection inside the desktop', async () => {
  const {readFile} = await import('node:fs/promises');
  for (const file of ['apps/vscode', 'screen/lock_screen']) {
    const view = await readFile(new URL('../components/' + file + '.jsx', import.meta.url), 'utf8');
    assert.equal(/<select\b|<option\b/.test(view), false, file);
  }
});

test('Arch startup spends exactly five seconds on splash and automatic login', async () => {
  const { bootStep } = await import('../lib/launch.mjs');
  assert.deepEqual(bootStep(0), { phase: 'splash', remaining: 2600 });
  assert.deepEqual(bootStep(2599), { phase: 'splash', remaining: 1 });
  assert.deepEqual(bootStep(2600), { phase: 'login', remaining: 1350 });
  assert.deepEqual(bootStep(4100), { phase: 'reveal', remaining: 900 });
  assert.deepEqual(bootStep(4999), { phase: 'reveal', remaining: 1 });
  for (const time of [5000, 5100, 12000]) {
    assert.deepEqual(bootStep(time), { phase: 'desktop', remaining: 0 });
  }
});

test('repeat visits boot again, app links stay instant and saved session controls work', async () => {
  const { initialSession } = await import('../lib/launch.mjs');
  const saved = { booting_screen: 'false' };
  const read = key => saved[key] ?? null;
  assert.equal(initialSession('', read), 'splash');
  assert.equal(initialSession('?utm_source=portfolio', read), 'splash');
  assert.equal(initialSession('?app=projects', read), 'desktop');
  saved['screen-locked'] = 'true';
  assert.equal(initialSession('', read), 'locked');
  saved['shut-down'] = 'true';
  assert.equal(initialSession('', read), 'off');
  assert.equal(initialSession('?app=vscode&repo=regular', read), 'desktop');
});

test('desktop reveal stays inside the five second startup', async () => {
  const { bootStep } = await import('../lib/launch.mjs');
  assert.deepEqual(bootStep(3949), { phase: 'login', remaining: 1 });
  assert.deepEqual(bootStep(3950), { phase: 'reveal', remaining: 1050 });
});

test('search stays in Chrome and preserves special characters', async () => {
  const { navigate, searchTerm } = await import('../lib/chrome.mjs');
  assert.equal(searchTerm(navigate('Rust & C++')), 'Rust & C++');
  assert.equal(searchTerm('https://google.com/search?q=arch+linux'), 'arch linux');
  assert.equal(searchTerm('https://example.org/search?q=1'), null);
  assert.equal(searchTerm(null), null);
});

test('compose drafts contain only editable fields', async () => {
  const { draftFields } = await import('../lib/draft.mjs');
  assert.deepEqual(draftFields({to:'other', name:'Ada', subject:'Hi', message:'Test', email:42}),
    {name:'Ada', email:'', subject:'Hi', message:'Test'});
});

test('reader accepts only bounded source queries and never caches feeds', async () => {
  const { default: reader } = await import('../api/reader.js');
  for (const query of [{source:'https://example.org',q:'a'}, {source:'news',q:' '},
      {source:'wiki',q:['a','b']}, {source:'wiki',q:'a'.repeat(257)}]) {
    const response = {
      setHeader(key,value) { assert.equal(key,'Cache-Control'); assert.match(value,/no-store/); },
      status(code) { assert.equal(code,400); return this; },
      end() {},
    };
    await reader({ method:'GET', query },response);
  }
});

test('Chrome start page offers live news and article search with URL support', async () => {
  const { startSearch, searchTerm } = await import('../lib/chrome.mjs');
  const news = startSearch('C++ & Rust', 'news');
  assert.equal(searchTerm(news), 'C++ & Rust');
  assert.equal(new URL(news).searchParams.get('tbm'), 'nws');
  assert.equal(startSearch('example.com', 'wiki'), 'https://example.com/');
  assert.equal(startSearch('   ', 'news'), null);
});

test('search source survives navigation and Google URLs open in the reader', async () => {
  const { searchSource, startSearch, searchTerm } = await import('../lib/chrome.mjs');
  for (const source of ['google', 'wiki', 'news']) {
    const page = startSearch('Rust & C++', source);
    assert.equal(searchTerm(page), 'Rust & C++');
    assert.equal(searchSource(page), source);
  }
  assert.equal(searchSource('https://www.google.com/search?q=arch'), 'google');
  assert.equal(startSearch('example.com', 'news'), 'https://example.com/');
});

test('Google results omit unsafe links, credentials and upstream metadata', async () => {
  const { organicResults } = await import('../lib/google.js');
  assert.deepEqual(organicResults({ organic: [
    {title:'Good',link:'https://archlinux.org',snippet:'Linux',extra:'secret'},
    {title:'Bad',link:'javascript:alert(1)'}, {title:'Invalid',link:'oops'},
    {title:'Credentials',link:'https://user@example.com/'},
    {title:'Missing link'}, null,
  ]}), [{title:'Good',url:'https://archlinux.org/',detail:'Linux'}]);
  assert.throws(() => organicResults({error:'invalid key'}));
});

test('Google endpoint uses a server-only key and returns only normalized results', async t => {
  const { default: reader } = await import('../api/reader.js');
  const saved = process.env.SERPER_API_KEY;
  t.after(() => {
    if (saved === undefined) delete process.env.SERPER_API_KEY;
    else process.env.SERPER_API_KEY = saved;
  });
  const response = {
    setHeader() {}, status(code) { this.code = code; return this; },
    json(body) { this.body = body; }, end() {},
  };
  const query = { source: 'google', q: 'C++ & Rust' };
  const request = { method: 'GET', query, headers: {} };
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ organic: [{ title: 'Docs', link: 'https://example.com/doc' }], metadata: 'private' })
  );
  delete process.env.SERPER_API_KEY;
  await reader(request, response);
  assert.equal(response.code, 503);
  assert.equal(fetchMock.mock.calls.length, 0);
  process.env.SERPER_API_KEY = 'test-only';
  await reader(request, response);
  const [url, init] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, 'https://google.serper.dev/search');
  assert.equal(init.headers['X-API-KEY'], 'test-only');
  assert.equal(JSON.parse(init.body).q, query.q);
  assert.equal(response.code, 200);
  assert.deepEqual(response.body, { results: [{ title:'Docs', url:'https://example.com/doc', detail:'' }] });
  fetchMock.mock.mockImplementation(async () => new Response('quota', {status:429}));
  await reader(request, response);
  assert.equal(response.code, 429);
});
