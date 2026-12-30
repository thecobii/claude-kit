import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const HOOK = path.join(import.meta.dirname, 'finish-check.mjs');
const CHECK = 'node check.cjs';

function project() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'finish-check-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir });
  const write = (name, text) => fs.writeFileSync(path.join(dir, name), text);
  write('.gitignore', 'runs.log\n');
  write('check.cjs', "const fs = require('fs'); fs.appendFileSync('runs.log', 'x'); if (fs.readFileSync('app.txt', 'utf8') !== 'good') { console.log('app is broken'); process.exit(1); }");
  write('app.txt', 'good');
  git('init', '-q');
  git('add', '.');
  git('commit', '-qm', 'start');
  const stop = (...args) => spawnSync(process.execPath, [HOOK, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  const runs = () => fs.readFileSync(path.join(dir, 'runs.log'), 'utf8').length;
  return { write, stop, runs };
}

test('blocks with the reason until the check passes', () => {
  const { write, stop } = project();
  write('app.txt', 'bad');
  const blocked = stop(CHECK);
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /app is broken/);
  assert.equal(stop(CHECK).status, 2);
  write('app.txt', 'good');
  assert.equal(stop(CHECK).status, 0);
});

test('runs again only after something changed', () => {
  const { write, stop, runs } = project();
  stop(CHECK);
  stop(CHECK);
  assert.equal(runs(), 1);
  write('new.txt', 'untracked files count too');
  stop(CHECK);
  assert.equal(runs(), 2);
});

test('a missing command is an error, not a block', () => {
  assert.equal(project().stop().status, 1);
});

test('the example settings are valid and start this hook', () => {
  const settings = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'settings.json'), 'utf8'));
  const [{ hooks: [hook] }] = settings.hooks.Stop;
  assert.equal(path.basename(hook.args[0]), path.basename(HOOK));
  for (const rule of [...settings.permissions.deny, ...settings.permissions.ask]) assert.match(rule, /^(Read|Bash|PowerShell)\(.+\)$/);
});
