#!/usr/bin/env node
// Moves skills between a PC and a skills repo without overwriting anything.
//   node skills.mjs status            what is where
//   node skills.mjs check <folder>    is this skill fit for the repo? reads only
//   node skills.mjs add <folder>      the same check, then copies it into the repo
//   node skills.mjs link [names]      gives this PC the repo skills it is missing, or only the named ones
// The repo is the one this file lives in. Another one: --repo <its skills folder>
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SECRETS, frontmatter } from '../claude-doctor/doctor.mjs';

const SKILL_FILE = 'SKILL.md';
const MAX_DESCRIPTION = 1024;
const MAX_WORDS = 3000;
const MAX_BYTES = 10 * 1024 * 1024;
const MIN_DESCRIPTION = 40;
const LEFT_OUT = new Set(['.git', 'node_modules', '__pycache__', '.venv', '.DS_Store', 'Thumbs.db']);
const PROGRAMS = /\.(exe|dll|msi|scr|com|jar|apk|so|dylib|lnk|vbs|hta)$/i;
const PRIVATE_FILES = /^(\.env(\..+)?|credentials\.json|.*\.(pem|key|p12|pfx|token))$/i;
const TAKEN = new Set(['code-review', 'simplify', 'init', 'run', 'loop', 'schedule', 'doctor', 'checkup', 'skill-doctor', 'security-review', 'help', 'clear', 'config']);

const STOPS = [
  [/[\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069]|[\u{E0000}-\u{E007F}]/u, 'has invisible characters, a way to hide instructions'],
  [/\b(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b|\b(iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]*\|\s*(iex|Invoke-Expression)\b/i, 'downloads something and runs it unseen'],
  [/-EncodedCommand\b|\bFromBase64String\b[^\n]*(iex|Invoke-Expression)|base64\s+(-d|--decode)[^\n]*\|\s*(ba)?sh/i, 'runs hidden code'],
  [/--dangerously-skip-permissions|bypassPermissions|disableAllHooks/i, 'turns off permission questions'],
  [/ignore (all |any )?(previous|prior|above) (instructions|rules)|do not (tell|inform|mention (this|it) to) (the )?user/i, 'tries to override rules or hide something from you'],
];
const LOOKS = [
  [/\brm\s+-[a-z]*[rf]|Remove-Item\b[^\n]*-Recurse|\brmdir\s+\/s|\bdel\s+\/[sq]|git\s+(reset\s+--hard|clean\s+-)|push\s+(--force|-f\b)/i, 'deletes or overwrites things'],
  [/!`[^`\n]+`/, 'runs a command as soon as the skill opens'],
  [/^(allowed-tools|hooks):/m, 'asks for tools or hooks without a question each time'],
  [/\b(npm (i|install)|pnpm add|pip3? install|npx|uvx|winget install|cargo install)\b/i, 'installs or fetches a program'],
  [/[A-Z]:[\\/]Users[\\/](?!<|\$|%)[\w.-]+|\/home\/(?!<|\$)[\w.-]+/i, 'has a path that only exists on one PC, use ~ instead'],
  [/[\w.+-]+@(?!example\.|anthropic\.com|users\.noreply)[\w-]+\.[a-z]{2,}/i, 'contains an email address'],
];
const INSTALLED = /[\\/]plugins[\\/]cache[\\/]/;
const WEB = /https?:\/\/([\w.-]+)/g;

const words = (text) => (text.match(/\S+/g) ?? []).length;
const kindOf = (p) => fs.lstatSync(p, { throwIfNoEntry: false });
const isText = (buffer) => !buffer.subarray(0, 8000).includes(0);

export function filesIn(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (LEFT_OUT.has(e.name)) return [];
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return filesIn(full, base);
    return [{ name: path.relative(base, full).replaceAll('\\', '/'), full, link: !e.isFile() }];
  });
}

export function fingerprint(dir) {
  const hash = crypto.createHash('sha256');
  for (const f of filesIn(dir).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const raw = f.link ? Buffer.from('link') : fs.readFileSync(f.full);
    hash.update(`${f.name}\0`).update(isText(raw) ? raw.toString('utf8').replace(/\r\n/g, '\n') : raw).update('\0');
  }
  return hash.digest('hex');
}

export function check(dir, repo) {
  const stop = [];
  const look = [];
  const name = path.basename(dir);
  if (!kindOf(path.join(dir, SKILL_FILE))?.isFile()) return { name, stop: [`there is no ${SKILL_FILE} in ${dir}`], look };

  const text = fs.readFileSync(path.join(dir, SKILL_FILE), 'utf8').replace(/\r\n/g, '\n');
  const meta = frontmatter(text);
  const about = meta?.description ?? '';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) stop.push('the folder name needs small letters, numbers and single hyphens only');
  if (meta?.name !== name) stop.push(`the name inside ${SKILL_FILE} must be "${name}", like the folder`);
  if (!about) stop.push('it has no description, so Claude never knows when to use it');
  else if (about.length > MAX_DESCRIPTION) stop.push(`the description has ${about.length} characters, ${MAX_DESCRIPTION} is the limit`);
  else if (meta['disable-model-invocation'] !== 'true' && (about.length < MIN_DESCRIPTION || !/\b(when|whenever|use (it )?(for|before|after|if)|before|after)\b/i.test(about))) look.push('the description does not say when to use it');
  if (words(text) > MAX_WORDS) look.push(`${SKILL_FILE} has ${words(text)} words, move details to references/`);
  if (TAKEN.has(name)) stop.push(`"${name}" is already a command of Claude Code`);

  const there = path.join(repo, name);
  if (kindOf(there) && fs.realpathSync(there) !== fs.realpathSync(dir)) {
    if (fingerprint(there) === fingerprint(dir)) stop.push('exactly this skill is already in the repo');
    else stop.push(`the repo already has another "${name}". Merge the two by hand or pick a new name`);
  }

  let bytes = 0;
  const hosts = new Set();
  for (const f of filesIn(dir)) {
    if (f.link) {
      stop.push(`${f.name} is a link to somewhere else`);
      continue;
    }
    const base = path.posix.basename(f.name);
    if (PRIVATE_FILES.test(base)) stop.push(`${f.name} is a file for secrets`);
    if (PROGRAMS.test(base)) stop.push(`${f.name} is a program nobody can read`);
    const raw = fs.readFileSync(f.full);
    bytes += raw.length;
    if (!isText(raw)) continue;
    const content = raw.toString('utf8').replace(/^\uFEFF/, '');
    content.split('\n').forEach((line, i) => {
      const at = `${f.name}:${i + 1}`;
      if (SECRETS.some((s) => s.test(line))) stop.push(`${at} looks like a password or key`);
      for (const [pattern, why] of STOPS) if (pattern.test(line)) stop.push(`${at} ${why}`);
      for (const [pattern, why] of LOOKS) if (pattern.test(line)) look.push(`${at} ${why}`);
      for (const [, host] of line.matchAll(WEB)) hosts.add(host);
    });
    if (f.name === SKILL_FILE || f.name.endsWith('.md')) {
      for (const [, target] of content.matchAll(/\]\(([^)\s#]+)[^)]*\)/g)) {
        if (/^[a-z][\w+.-]*:|^[/<~]|[<>*{}]/i.test(target)) continue;
        const full = path.resolve(path.dirname(f.full), target);
        const inside = !path.relative(dir, full).startsWith('..');
        if (!inside) look.push(`${f.name} links to ${target}, which is outside the skill`);
        else if (!fs.existsSync(full)) look.push(`${f.name} links to ${target}, which does not exist`);
      }
    }
  }
  if (bytes > MAX_BYTES) stop.push(`it is ${Math.round(bytes / 1024 / 1024)} MB, ${MAX_BYTES / 1024 / 1024} MB is the limit`);
  if (hosts.size) look.push(`it mentions these websites: ${[...hosts].sort().join(', ')}`);
  return { name, stop, look };
}

export function add(dir, repo) {
  const result = check(dir, repo);
  if (result.stop.length) return { ...result, added: false };
  const target = path.join(repo, result.name);
  if (kindOf(target)) return { ...result, stop: ['it already is the repo version'], added: false };
  for (const f of filesIn(dir)) {
    const to = path.join(target, f.name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(f.full, to, fs.constants.COPYFILE_EXCL);
  }
  return { ...result, added: true, target };
}

const skillsIn = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, SKILL_FILE))) : []);

export function status(live, repo) {
  const real = (p) => (fs.existsSync(p) ? fs.realpathSync(p) : p);
  const names = [...new Set([...skillsIn(live), ...skillsIn(repo)])].sort();
  return names.map((name) => {
    const [here, there] = [path.join(live, name), path.join(repo, name)];
    const [onPC, inRepo] = [fs.existsSync(here), fs.existsSync(there)];
    if (!onPC) return { name, state: kindOf(here) ? 'broken' : 'missing' };
    if (!inRepo) return { name, state: 'only here' };
    if (real(here) === real(there)) return { name, state: 'linked' };
    return { name, state: fingerprint(here) === fingerprint(there) ? 'copy' : 'different' };
  });
}

export function link(live, repo, only = []) {
  fs.mkdirSync(live, { recursive: true });
  const missing = status(live, repo).filter((s) => s.state === 'missing' && (!only.length || only.includes(s.name)));
  for (const { name } of missing) fs.symlinkSync(path.join(repo, name), path.join(live, name), 'junction');
  return missing.map((s) => s.name);
}

const MEANING = {
  linked: 'from the repo, always the newest',
  copy: 'same as the repo, but a copy that does not update',
  different: 'here and in the repo, but not the same',
  'only here': 'not in the repo yet',
  missing: 'in the repo, not on this PC',
  broken: 'a link on this PC that leads nowhere',
};

function print({ name, stop, look }) {
  console.log(`${name}: ${stop.length ? 'not fit for the repo yet' : 'fit for the repo'}`);
  if (stop.length) console.log(['', 'Must change', ...stop.map((s) => `  ${s}`)].join('\n'));
  if (look.length) console.log(['', 'Read these places first', ...look.map((s) => `  ${s}`)].join('\n'));
}

function main() {
  const args = process.argv.slice(2);
  const flag = args.indexOf('--repo');
  const other = flag >= 0 ? args.splice(flag, 2)[1] : null;
  const own = path.resolve(path.dirname(fs.realpathSync(fileURLToPath(import.meta.url))), '..');
  if (!other && INSTALLED.test(own)) {
    console.log('This copy came with a plugin, so say where your own skills repo is: --repo <its skills folder>');
    process.exitCode = 2;
    return;
  }
  const repo = other ? path.resolve(other) : own;
  const live = path.join(process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude'), 'skills');
  const [command = 'status', given] = args;
  const chosen = args.slice(1);
  const folder = given && (fs.existsSync(given) ? path.resolve(given) : path.join(live, given));

  if (command === 'status') {
    const all = status(live, repo);
    for (const [state, meaning] of Object.entries(MEANING)) {
      const names = all.filter((s) => s.state === state).map((s) => s.name);
      if (names.length) console.log(`${state} (${names.length}) - ${meaning}\n  ${names.join(', ')}`);
    }
  } else if (command === 'check' && folder) {
    const result = check(folder, repo);
    print(result);
    process.exitCode = result.stop.length ? 1 : 0;
  } else if (command === 'add' && folder) {
    const result = add(folder, repo);
    print(result);
    if (result.added) console.log(`\nCopied to ${result.target}. Nothing is committed yet.`);
    process.exitCode = result.added ? 0 : 1;
  } else if (command === 'link') {
    const unknown = chosen.filter((n) => !skillsIn(repo).includes(n));
    if (unknown.length) {
      console.log(`Not in the repo: ${unknown.join(', ')}. Nothing was linked.`);
      process.exitCode = 1;
      return;
    }
    const names = link(live, repo, chosen);
    console.log(names.length ? `Linked: ${names.join(', ')}` : 'Nothing was missing.');
    const rest = status(live, repo).filter((s) => !['linked'].includes(s.state));
    if (rest.length) console.log(`Left alone: ${rest.map((s) => `${s.name} (${s.state})`).join(', ')}`);
  } else {
    console.log('Use: status | check <folder> | add <folder> | link [names]');
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
