#!/usr/bin/env node
// Stops private words, keys and addresses before they reach a public repo. Prints places, never the text.
// The private words come from .kit-scrub.local.json, which git ignores. Without it only the general patterns run.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECRETS } from '../skills/claude-doctor/doctor.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIST = path.join(ROOT, '.kit-scrub.local.json');
const GENERAL = [
  /[A-Z]:[\\/]+Users[\\/]+(?!\\?[<$%\[(]|someone\b)[\w.-]+/i,
  /\/home\/(?![<$])[\w.-]+/,
  /\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01])|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7]))(?:\.\d{1,3}){2,3}\b/,
  /\b[\w-]+\.ts\.net\b/i,
  /[\w.+-]+@(?!example\.|users\.noreply\.)[\w-]+\.(?:com|net|org|ch|de|pt|io)\b/i,
];

const { deny = [], allow = [] } = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')) : {};
const patterns = [...SECRETS, ...GENERAL, ...deny.map((d) => new RegExp(d, 'i'))];
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) => f && fs.existsSync(path.join(ROOT, f)));

const hits = files.flatMap((file) =>
  fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').flatMap((line, i) => {
    const rest = allow.reduce((text, ok) => text.replaceAll(ok, ''), line);
    return patterns.some((p) => p.test(rest)) ? [`${file}:${i + 1}`] : [];
  }),
);
if (hits.length) {
  console.error(`Something private may be in:\n  ${hits.join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log(`${files.length} files, nothing private found${deny.length ? '' : ' (no private word list here, general patterns only)'}.`);
}
