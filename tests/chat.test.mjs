import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readHistory,saveHistory} from '../lib/chat-history.mjs';

test('Sequoia uses one tab, clears old persisted history and rejects corrupt data',()=>{
  const store=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
  global.localStorage=store();
  localStorage.setItem('portfolio-sequoia-v2','old');
  const a=store();
  global.sessionStorage=a;
  assert.deepEqual(readHistory(),[]);
  assert.equal(localStorage.getItem('portfolio-sequoia-v2'),undefined);
  const messages=[{role:'user',content:'TapCart?'}];
  assert.equal(saveHistory(messages),true);
  assert.deepEqual(readHistory(),messages);
  global.sessionStorage=store();
  assert.deepEqual(readHistory(),[]);
  global.sessionStorage=a;
  assert.deepEqual(readHistory(),messages);
  saveHistory([]);
  assert.deepEqual(readHistory(),[]);
  saveHistory([{role:'system',content:'unsafe'}]);
  assert.deepEqual(readHistory(),[]);
  global.sessionStorage={getItem(){throw Error()},setItem(){throw Error()}};
  assert.deepEqual(readHistory(),[]);
  assert.equal(saveHistory(messages),false);
});

test('Sequoia does not name where messages are sent', async () => {
    const { readFile } = await import('node:fs/promises');
    const app = await readFile(new URL('../components/apps/sequoia.jsx', import.meta.url), 'utf8');
    assert.doesNotMatch(app, /NVIDIA/i);
});

test('a new Sequoia reply arrives word by word, and a long one takes no longer', async () => {
    const { replyParts } = await import('../lib/reply.mjs');
    const text = 'Jeevan built RaftKV,\n\nand  TapCart.';
    const parts = replyParts(text);
    assert.equal(parts.map((p) => p.part).join(''), text);
    assert.deepEqual(parts.filter((p) => p.delay !== undefined).map((p) => p.delay), [0, 35, 70, 105, 140]);
    assert.equal(parts.filter((p) => p.last).length, 1);
    assert.ok(replyParts('word '.repeat(600)).filter((p) => p.delay !== undefined).at(-1).delay <= 1400);
});

test('Sequoia shows it is working and animates only the reply that just arrived', async () => {
    const { readFile } = await import('node:fs/promises');
    const app = await readFile(new URL('../components/apps/sequoia.jsx', import.meta.url), 'utf8');
    assert.match(app, /chat-typing/);
    assert.match(app, /message === fresh/);
});

test('Sequoia is a terminal program: slash commands and a prompt line, no web form', async () => {
    const { readFile } = await import('node:fs/promises');
    const { commands, matchCommands } = await import('../lib/sequoia-cli.mjs');
    assert.deepEqual(matchCommands('/ta').map((c) => c.name), ['/tapcart']);
    assert.equal(matchCommands('/').length, commands.length);
    assert.deepEqual(matchCommands('what is /tapcart'), []);
    assert.deepEqual(matchCommands('hello'), []);
    const app = await readFile(new URL('../components/apps/sequoia.jsx', import.meta.url), 'utf8');
    assert.doesNotMatch(app, /Your question/);
    const css = await readFile(new URL('../styles/index.css', import.meta.url), 'utf8');
    assert.match(css, /\.cli-line textarea \{[^}]*opacity: 0/);
    assert.doesNotMatch(css, /\.arch-chat/);
});
