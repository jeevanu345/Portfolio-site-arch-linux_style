import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sourceWorkspace } from '../lib/source-workspace.mjs';

test('source workspace opens the public Linux repository by default', () => {
    const workspace = sourceWorkspace();
    assert.equal(workspace.repository, 'https://github.com/jeevanu345/Portfolio-site-arch-linux_style');
    assert.equal(workspace.editor, 'https://github1s.com/jeevanu345/Portfolio-site-arch-linux_style/blob/main/src/App.jsx');
});

test('regular portfolio opens the corresponding public source in VS Code', () => {
    const workspace = sourceWorkspace('regular');
    assert.equal(workspace.repository, 'https://github.com/jeevanu345/portfolio-site');
    assert.equal(workspace.editor, 'https://github1s.com/jeevanu345/portfolio-site/blob/main/pages/index.tsx');
});

test('unknown workspace selection falls back to Linux source', () => {
    assert.deepEqual(sourceWorkspace('unknown'), sourceWorkspace());
});

test('fallback reads the same starter file through GitHub raw content', () => {
    assert.equal(sourceWorkspace().raw, 'https://raw.githubusercontent.com/jeevanu345/Portfolio-site-arch-linux_style/main/src/App.jsx');
    assert.equal(sourceWorkspace('regular').raw, 'https://raw.githubusercontent.com/jeevanu345/portfolio-site/main/pages/index.tsx');
});

test('GitHub paths encode filename characters and identify text files', async () => {
    const { sourceFile, canPreview } = await import('../lib/source-workspace.mjs');
    const source = sourceFile('linux', 'components/util components/clock.jsx');
    assert.match(source.raw, /components\/util%20components\/clock\.jsx$/);
    assert.match(source.github, /\/blob\/main\//);
    assert.equal(canPreview('components/util components/clock.jsx'), true);
    assert.equal(canPreview('public/images/logos/logo.png'), false);
});
