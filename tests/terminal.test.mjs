import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { errors, promptFor, quoteName, titleFor, uptime } from '../lib/terminal.mjs';

test('the prompt is the one a fresh Arch install uses', () => {
    assert.equal(promptFor('~'), '[jeevan@archlinux ~]$');
    assert.equal(promptFor('projects'), '[jeevan@archlinux projects]$');
    assert.equal(titleFor('~'), 'jeevan@archlinux:~');
    assert.equal(titleFor('projects'), 'jeevan@archlinux:~/projects');
});

test('output is worded the way bash and ls word it', () => {
    assert.equal(errors.unknown('vim'), 'bash: vim: command not found');
    assert.equal(errors.cd('nope'), 'bash: cd: nope: No such file or directory');
    assert.equal(errors.ls('nope'), "ls: cannot access 'nope': No such file or directory");
    assert.equal(quoteName('The Magic of Thinking Big'), "'The Magic of Thinking Big'");
    assert.equal(quoteName('RaftKV'), 'RaftKV');
});

test('typing happens on the prompt line itself, with no input box', async () => {
    const css = await readFile(new URL('../styles/index.css', import.meta.url), 'utf8');
    assert.match(css, /\.arch-terminal-line input \{[^}]*opacity: 0/);
    assert.doesNotMatch(css, /\.arch-terminal form input/);
});

test('uptime counts one second or one minute in the singular', () => {
    assert.equal(uptime(1500), '1 sec');
    assert.equal(uptime(2000), '2 secs');
    assert.equal(uptime(61000), '1 min');
    assert.equal(uptime(120000), '2 mins');
});
