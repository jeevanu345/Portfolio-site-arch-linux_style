import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const templateArt = new Set(["333f412bbbfd200ba0af86b8b815c97991c8e89f", "895cddc23a4bc6d918447a5c4cfa20eaad80836d", "b3449f18fc0e9d6a01cb409e3af2fba805d54cbb", "287feee37433cb3093bbde15a2eb7d62c976ed4b", "2d474056a230f6729dca603330cb53ff4ecf166d", "024438bdd512ccac1474de75261b246c033b9e7e"]);

test('the desktop ships none of the starter template artwork', async () => {
    for (const name of ['bitmoji.png', 'fevicon.png', 'fevicon.svg', 'logo.png', 'logo_1024.png', 'logo_1200.png']) {
        const data = await readFile(new URL('public/images/logos/' + name, root));
        const blob = createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex');
        assert.ok(!templateArt.has(blob), name);
    }
});

test('no PDF is published and the source listing has none either', async () => {
    const published = await readdir(new URL('public', root), { recursive: true });
    assert.deepEqual(published.filter(file => file.endsWith('.pdf')), []);
    const tree = JSON.parse(await readFile(new URL('data/source-files.json', root)));
    assert.deepEqual([...tree.linux, ...tree.regular].filter(file => file.endsWith('.pdf')), []);
});

test('the browser tab shows the penguin, at a fresh address so the old icon is not reused', async () => {
    const svg = await readFile(new URL('public/images/logos/fevicon.svg', root), 'utf8');
    assert.match(svg, /aria-label="Penguin"/);
    const html = await readFile(new URL('index.html', root), 'utf8');
    assert.match(html, /fevicon\.svg\?v=penguin1/);
    assert.match(html, /logo\.png\?v=penguin1/);
});

test('spoken languages are listed as English, Kannada, Hindi', async () => {
    const { readFile } = await import('node:fs/promises');
    const read = async (file) => (await readFile(new URL('../' + file, import.meta.url), 'utf8')).replace(/\s+/g, ' ');
    assert.match(await read('components/apps/jeevan.jsx'), /I speak English, Kannada and Hindi/);
    assert.match(await read('components/apps/terminal.jsx'), /languages: \['English', 'Kannada', 'Hindi'\]/);
});
