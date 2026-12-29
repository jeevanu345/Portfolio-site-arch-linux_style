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
