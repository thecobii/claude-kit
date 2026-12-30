import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const SCRIPT = path.join(import.meta.dirname, 'scripts/map-repo.sh').replaceAll('\\', '/');
const GIT_BASH = 'C:/Program Files/Git/bin/bash.exe';
const bash = process.platform === 'win32' && fs.existsSync(GIT_BASH) ? GIT_BASH : 'bash';
const run = (dir, ...flags) => execFileSync(bash, [SCRIPT, '--full', ...flags, '.'], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });

test('a new run keeps the hand-written block and rebuilds the table', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'map-repo-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const map = path.join(dir, 'AGENTS.md');
  fs.writeFileSync(map, '<!-- HAND -->\n- Login lives in web.\n\n## Boundaries\n- Ask before a deploy.\n<!-- /HAND -->\n');
  fs.mkdirSync(path.join(dir, 'web'));
  fs.writeFileSync(path.join(dir, 'web/package.json'), '{ "version": "1.8.0" }');

  run(dir);
  const text = fs.readFileSync(map, 'utf8');
  assert.match(text, /- Login lives in web\.\n\n## Boundaries\n- Ask before a deploy\./);
  assert.match(text, /\| web \| .* \| 1\.8\.0 \| npm \|/);

  run(dir, '--check');
  fs.mkdirSync(path.join(dir, 'api'));
  fs.writeFileSync(path.join(dir, 'api/go.mod'), 'module api\n');
  assert.throws(() => run(dir, '--check'));
});
