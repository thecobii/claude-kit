import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { alwaysLoaded, check, frontmatter, inventory, projectInventory, report } from './doctor.mjs';

function setup(files) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-doctor-'));
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(home, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  return home;
}
const run = (files, options = {}) => {
  const home = setup(files);
  return check(inventory(home), { home, ...options }).map((f) => `${f.level} | ${f.where} | ${f.text}`);
};
const skill = (name, body = 'Do it.', extra = '') => `---\nname: ${name}\ndescription: Does one thing.\n${extra}---\n\n${body}\n`;
const DAY = 86_400_000;

test('a clean setup has no findings', () => {
  assert.deepEqual(run({ 'CLAUDE.md': '# Rules\n\nReply short.\n', 'skills/one/SKILL.md': skill('one') }, { usage: { one: { lastUsedAt: Date.now() } } }), []);
});

test('reads folded and quoted descriptions', () => {
  assert.equal(frontmatter('---\nname: a\ndescription: >-\n  first\n  second\n---\n').description, 'first second');
  assert.equal(frontmatter('---\r\ndescription: "x: y"\r\n---\r\n'.replace(/\r/g, '')).description, 'x: y');
  assert.equal(frontmatter('no header'), null);
});

test('counts only what really loads in every chat', () => {
  const home = setup({
    'CLAUDE.md': 'x'.repeat(400),
    'rules/all.md': 'x'.repeat(80),
    'rules/code.md': `---\npaths:\n  - "**/*.go"\n---\n${'x'.repeat(4000)}`,
    'skills/typed/SKILL.md': skill('typed', 'x', 'disable-model-invocation: true\n'),
  });
  assert.deepEqual(alwaysLoaded(inventory(home)), [['CLAUDE.md', 100], ['all.md', 20]]);
});

test('finds diaries, model versions, shouting and old tricks', () => {
  const notes = Array.from({ length: 5 }, (_, i) => `- 2026-06-1${i}: a story`).join('\n');
  const found = run({ 'agents/old.md': skill('old', `${notes}\nRun it on Opus 4.8.\nUse caveman mode.\n${'You MUST. '.repeat(7)}`) });
  for (const part of ['diary of 5', 'Opus 4.8', 'broken grammar', 'shouts 7 times']) assert.ok(found.some((f) => f.includes(part)), part);
});

test('finds dead paths but not placeholders, web links or marked lines', () => {
  const body = ['[gone](missing.md)', '[here](SKILL.md)', '`~/.claude/rules/none.md`', '`~/.claude/context/<file>`', '[web](https://example.com/a.md)', '[old](away.md) <!-- doctor:ok example -->'].join('\n');
  const found = run({ 'skills/one/SKILL.md': skill('one', body) }).filter((f) => f.includes('gone:'));
  assert.equal(found.length, 2);
  assert.match(found[0], /missing\.md/);
  assert.match(found[1], /none\.md/);
});

test('reports a secret without showing it', () => {
  const secret = `ghp_${'a'.repeat(36)}`;
  const found = run({ 'CLAUDE.md': `token ${secret}\n` });
  assert.ok(found.some((f) => f.includes('CLAUDE.md:1') && f.includes('secret')));
  assert.ok(!found.join().includes(secret));
});

test('finds memories nobody can reach', () => {
  const found = run({ 'projects/p/memory/MEMORY.md': '- [a](a.md)\n- [b](b.md)\n', 'projects/p/memory/a.md': 'x', 'projects/p/memory/c.md': 'x' });
  assert.ok(found.some((f) => f.includes('b.md')));
  assert.ok(found.some((f) => f.includes('does not list c.md')));
});

test('compares the live files with the repo', () => {
  const repo = setup({ 'CLAUDE.md': 'same\r\n', 'rules/a.md': 'one', 'rules/b.md': 'only in the repo' });
  const found = run({ 'CLAUDE.md': 'same\n', 'rules/a.md': 'two' }, { repo });
  assert.deepEqual(found.map((f) => f.split(' | ')[1]), ['rules/a.md', 'rules/b.md']);
});

test('names skills that are never or long not used', () => {
  const files = { 'skills/new/SKILL.md': skill('new'), 'skills/old/SKILL.md': skill('old') };
  const found = run(files, { usage: { old: { lastUsedAt: Date.now() - 200 * DAY } } });
  assert.ok(found.some((f) => f.startsWith('note | skill new')));
  assert.ok(found.some((f) => f.includes('200 days ago')));
});

test('a project keeps its CLAUDE.md next to the .claude folder', () => {
  const project = setup({ 'CLAUDE.md': 'x', '.claude/rules/a.md': 'y' });
  const files = inventory(path.join(project, '.claude'), path.join(project, 'CLAUDE.md'));
  assert.deepEqual(files.map((f) => f.kind), ['main', 'rule']);
});

test('the report says when there is nothing to fix', () => {
  assert.match(report([], []), /Nothing to fix/);
});

test('says when a CLAUDE.md keeps AGENTS.md from loading', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doctor-agents-'));
  const write = (name, text) => fs.writeFileSync(path.join(dir, name), text);
  const names = () => projectInventory(dir).files.map((f) => f.name);

  write('AGENTS.md', '# Map\n');
  assert.deepEqual(names(), ['AGENTS.md']);
  write('CLAUDE.md', 'Where things live: `AGENTS.md`.\n');
  assert.deepEqual(names(), ['CLAUDE.md']);
  assert.match(projectInventory(dir).findings[0].text, /is not loaded/);
  write('CLAUDE.md', '@AGENTS.md\n');
  assert.deepEqual(names(), ['CLAUDE.md', 'AGENTS.md']);
  assert.deepEqual(projectInventory(dir).findings, []);
});

test('a folder that does not exist is an error, not a clean result', () => {
  const script = fileURLToPath(new URL('./doctor.mjs', import.meta.url));
  for (const args of [['--project'], ['--project', path.join(os.tmpdir(), 'no-such-folder-here')]]) {
    const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /needs a folder that exists/);
  }
});
