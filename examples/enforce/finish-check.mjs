#!/usr/bin/env node
// Stop hook: Claude cannot finish while the project's check fails.
//   node finish-check.mjs "npm test"
// Runs only when files changed since the check last passed, so a question costs no test run.
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const BLOCK = 2;
const LINES_SHOWN = 60;
const MAX_OUTPUT = 64 * 1024 * 1024;

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const command = process.argv[2];
if (!command) {
  console.error('finish-check needs the command to run, such as "npm test".');
  process.exit(1);
}

const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: MAX_OUTPUT, stdio: ['ignore', 'pipe', 'ignore'] });

// Null without git or without a first commit. The check then runs every time.
function fingerprint() {
  try {
    const hash = crypto.createHash('sha256').update(command).update(git('rev-parse', 'HEAD')).update(git('diff', 'HEAD', '--binary'));
    const top = git('rev-parse', '--show-toplevel').trim();
    for (const file of git('ls-files', '--others', '--exclude-standard', '--full-name', '-z', ':/').split('\0').filter(Boolean)) {
      const { size, mtimeMs } = fs.lstatSync(path.join(top, file));
      hash.update(`${file}\0${size}\0${mtimeMs}\0`);
    }
    return hash.digest('hex');
  } catch {
    return null;
  }
}

const state = fingerprint();
const passedFile = state && path.resolve(cwd, git('rev-parse', '--git-path', 'claude-finish-check').trim());
if (state && fs.existsSync(passedFile) && fs.readFileSync(passedFile, 'utf8') === state) process.exit(0);

const { status, stdout, stderr, error } = spawnSync(command, { cwd, shell: true, encoding: 'utf8', maxBuffer: MAX_OUTPUT });
if (status === 0) {
  // Taken again, because a check can write files of its own.
  const after = fingerprint();
  if (after) fs.writeFileSync(passedFile, after);
  process.exit(0);
}

const tail = `${stdout ?? ''}${stderr ?? ''}${error?.message ?? ''}`.trimEnd().split('\n').slice(-LINES_SHOWN).join('\n');
console.error(`"${command}" failed, so this is not done yet. Fix the cause, not the test. If it cannot pass, say why.\n\n${tail}`);
process.exit(BLOCK);
