#!/usr/bin/env node
// Checks the files that tell Claude how to work: rules, skills, agents and memories.
// Reads only, needs nothing installed, sends nothing anywhere.
//   node doctor.mjs                     your own setup in ~/.claude
//   node doctor.mjs --project <folder>  one project: its CLAUDE.md and .claude folder
//   node doctor.mjs --compare <folder>  also show where CLAUDE.md, rules and hooks differ from a copy
//   --json                              the same as data
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LIMITS = {
  alwaysLoadedTokens: 6000,
  skillWords: 3000,
  agentWords: 1000,
  ruleWords: 1000,
  descriptionChars: 1024,
  shouts: 6,
  diaryLines: 5,
  memoryIndexLines: 200,
  memoryIndexBytes: 25_000,
  unusedDays: 90,
};
const CHARS_PER_TOKEN = 4;
const DAY_MS = 86_400_000;
const IGNORE = /<!--\s*doctor:ok\b/;

const PHRASES = [
  [/\bcaveman\b|sacrifice grammar|drop articles/i, 'asks for broken grammar, which makes the writing worse. Ask for short, full sentences instead'],
  [/don'?t narrate|no narrating|no interim updates|hold (all )?findings/i, 'keeps Claude silent during long work. Say when an update is wanted instead'],
  [/think step[- ]by[- ]step|<scratchpad>|take a deep breath|\bultrathink\b/i, 'is a thinking trick for older models'],
  [/\bdouble-?check your|\bre-?verify (everything|before)|be (very |extra |extremely )?(thorough|careful)\b/i, 'is a general reminder. Name the check that matters, or drop it'],
  [/never writes? code (itself|yourself)|fan out by default|always delegate/i, 'forces helper agents even when the work does not split'],
];
const MODEL_PIN = /\b(?:opus|sonnet|haiku|fable)[ -]?\d(?:[.-]\d)?\b|\bgpt-?\d|\bgrok-/i;
const SHOUT = /\b(?:MUST|NEVER|ALWAYS|CRITICAL|IMPORTANT|MANDATORY)\b|★/g;
const DIARY = /^\s*[-*]\s+(?:\*\*)?(?:20\d\d-\d\d-\d\d|\d\d\.\d\d\.20\d\d)/;
export const SECRETS = [/\bghp_[A-Za-z0-9]{30,}/, /\bgithub_pat_[A-Za-z0-9_]{30,}/, /\bsk-ant-[A-Za-z0-9_-]{20,}/, /\bAIza[A-Za-z0-9_-]{30,}/, /\b\d{8,10}:AA[A-Za-z0-9_-]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];

const words = (text) => (text.match(/\S+/g) ?? []).length;
const tokens = (text) => Math.round(text.length / CHARS_PER_TOKEN);
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
const read = (file) => (isFile(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '');
const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []);

export function frontmatter(text) {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1];
  if (block === undefined) return null;
  const fields = {};
  let key = '';
  for (const line of block.split('\n')) {
    const field = /^([\w-]+):\s*(.*)$/.exec(line);
    if (field) {
      key = field[1];
      fields[key] = /^[>|][+-]?$/.test(field[2]) ? '' : field[2].replace(/^(["'])(.*)\1$/, '$2');
    } else if (key && /^\s+\S/.test(line)) {
      fields[key] = `${fields[key]} ${line.trim()}`.trim();
    }
  }
  return fields;
}

export function inventory(home, mainFile = path.join(home, 'CLAUDE.md')) {
  const at = (...parts) => path.join(home, ...parts);
  const files = [];
  const add = (kind, name, file) => {
    if (isFile(file)) files.push({ kind, name, file, text: read(file), meta: frontmatter(read(file)) });
  };
  add('main', 'CLAUDE.md', mainFile);
  for (const f of list(at('rules'))) if (f.endsWith('.md')) add('rule', f, at('rules', f));
  for (const f of list(at('agents'))) if (f.endsWith('.md')) add('agent', f.slice(0, -3), at('agents', f));
  for (const d of list(at('skills'))) add('skill', d, at('skills', d, 'SKILL.md'));
  for (const p of list(at('projects'))) {
    const dir = at('projects', p, 'memory');
    for (const f of list(dir)) if (f.endsWith('.md')) add(f === 'MEMORY.md' ? 'index' : 'memory', `${p}/${f}`, path.join(dir, f));
  }
  return files;
}

// Claude Code reads AGENTS.md by itself only while the project has no CLAUDE.md.
export function projectInventory(dir) {
  const agents = path.join(dir, 'AGENTS.md');
  const own = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'].map((f) => path.join(dir, f)).filter(isFile);
  const files = inventory(path.join(dir, '.claude'), path.join(dir, 'CLAUDE.md'));
  if (!isFile(agents) || own.some((f) => fs.realpathSync(f) === fs.realpathSync(agents))) return { files, findings: [] };
  if (own.length && !own.some((f) => /(^|\s)@(\.\.?\/)?AGENTS\.md\b/m.test(read(f)))) {
    return { files, findings: [{ level: 'look', where: 'AGENTS.md', text: 'is not loaded, because a CLAUDE.md is there too. Add the line @AGENTS.md to it' }] };
  }
  return { files: [...files, { kind: 'main', name: 'AGENTS.md', file: agents, text: read(agents), meta: null }], findings: [] };
}

export function alwaysLoaded(files) {
  const rows = [];
  for (const { kind, name, text, meta } of files) {
    if (kind === 'main' || (kind === 'rule' && !meta?.paths && !/^paths:/m.test(text.split('\n---')[0]))) rows.push([name, tokens(text)]);
    if (kind === 'agent' && meta?.description) rows.push([`agent ${name}`, tokens(name + meta.description)]);
    if (kind === 'skill' && meta?.['disable-model-invocation'] !== 'true') rows.push([`skill ${name}`, tokens(name + (meta?.description ?? ''))]);
  }
  return rows.sort((a, b) => b[1] - a[1]);
}

function brokenPaths({ file, text }, home) {
  const found = [];
  text.split('\n').forEach((line, i) => {
    if (IGNORE.test(line)) return;
    const targets = [];
    for (const [, target] of line.matchAll(/\]\(([^)\s]+)\)/g)) {
      const clean = target.split('#')[0];
      if (clean && !/^[a-z][\w+.-]*:|^[/<~]/i.test(clean)) targets.push([target, path.resolve(path.dirname(file), clean)]);
    }
    for (const [, target] of line.matchAll(/`(~\/\.claude\/[^`\s]+|[A-Z]:[\\/][^`\s]+)`/g)) {
      targets.push([target, target.startsWith('~') ? path.join(home, target.slice('~/.claude/'.length)) : target]);
    }
    for (const [shown, full] of targets) {
      if (/[<>*{}$|]|YYYY|\.\.\./.test(shown)) continue;
      if (!fs.existsSync(full.replace(/:\d+$/, '').replace(/[.,;]$/, ''))) found.push([i + 1, shown]);
    }
  });
  return found;
}

export function check(files, { home, repo, usage = {}, now = Date.now() }) {
  const findings = [];
  const add = (level, where, text) => findings.push({ level, where, text });
  const sum = alwaysLoaded(files).reduce((n, [, t]) => n + t, 0);
  if (sum > LIMITS.alwaysLoadedTokens) add('fix', 'every chat', `starts with about ${sum} tokens of these instructions, more than ${LIMITS.alwaysLoadedTokens}`);

  const maxWords = { skill: LIMITS.skillWords, agent: LIMITS.agentWords, rule: LIMITS.ruleWords, main: LIMITS.ruleWords };
  for (const entry of files) {
    const { kind, name, file, text, meta } = entry;
    const where = kind === 'memory' || kind === 'index' ? `memory ${name}` : `${kind} ${name}`;
    const lines = text.split('\n');

    lines.forEach((line, i) => {
      if (SECRETS.some((s) => s.test(line))) add('fix', `${where}:${i + 1}`, 'looks like a secret. Remove it and replace the key');
    });
    for (const [line, shown] of brokenPaths(entry, home)) add('fix', `${where}:${line}`, `points to something that is gone: ${shown}`);
    if (kind === 'memory') continue;
    if (kind === 'index') {
      if (lines.length > LIMITS.memoryIndexLines) add('look', where, `has ${lines.length} lines, only the first ${LIMITS.memoryIndexLines} load`);
      else if (Buffer.byteLength(text) > LIMITS.memoryIndexBytes) add('look', where, `is over ${LIMITS.memoryIndexBytes / 1000} KB, the rest does not load`);
      for (const f of list(path.dirname(file))) if (f.endsWith('.md') && f !== 'MEMORY.md' && !text.includes(f)) add('look', where, `does not list ${f}, so Claude never finds it`);
      continue;
    }

    if (words(text) > maxWords[kind]) add('look', where, `has ${words(text)} words. Move details to files that load when needed`);
    const diary = lines.filter((l) => DIARY.test(l)).length;
    if (diary >= LIMITS.diaryLines) add('fix', where, `carries a diary of ${diary} dated notes into every use. Keep the rule, archive the story`);
    const shouts = (text.match(SHOUT) ?? []).length;
    if (shouts > LIMITS.shouts) add('look', where, `shouts ${shouts} times (MUST, NEVER, ★). When everything is important, nothing is`);
    lines.forEach((line, i) => {
      if (IGNORE.test(line)) return;
      if (MODEL_PIN.test(line)) add('look', `${where}:${i + 1}`, `names a model version, which goes stale: ${MODEL_PIN.exec(line)[0]}`);
      for (const [pattern, why] of PHRASES) if (pattern.test(line)) add('look', `${where}:${i + 1}`, `"${pattern.exec(line)[0]}" ${why}`);
    });

    if (kind === 'skill' || kind === 'agent') {
      if (!meta?.description) add('fix', where, 'has no description, so Claude does not know when to use it');
      else if (meta.description.length > LIMITS.descriptionChars && meta['disable-model-invocation'] !== 'true') add('look', where, `has a description of ${meta.description.length} characters that loads in every chat`);
      if (meta?.name && meta.name !== name) add('fix', where, `is called "${meta.name}" inside`);
    }
    if (kind === 'skill' && meta?.['disable-model-invocation'] !== 'true') {
      const used = usage[name]?.lastUsedAt;
      const days = used ? Math.round((now - used) / DAY_MS) : null;
      if (days === null) add('note', where, 'has no recorded use');
      else if (days > LIMITS.unusedDays) add('note', where, `was last used ${days} days ago`);
    }
  }

  if (repo) {
    for (const part of ['CLAUDE.md', 'rules', 'hooks']) {
      const from = path.join(repo, part);
      const names = part === 'CLAUDE.md' ? [''] : new Set([...list(from), ...list(path.join(home, part))]);
      for (const n of names) {
        const shown = path.posix.join(part, n);
        if (read(path.join(from, n)) !== read(path.join(home, part, n))) add('fix', shown, 'is different here and in the copy');
      }
    }
  }
  return findings;
}

const valueOf = (flag) => {
  const i = process.argv.indexOf(flag);
  return i > 0 && process.argv[i + 1] ? path.resolve(process.argv[i + 1]) : null;
};

const LEVELS = [['fix', 'Fix'], ['look', 'Worth a look'], ['note', 'For your information']];

export function report(files, findings) {
  const loaded = alwaysLoaded(files);
  const out = [`${files.length} ${files.length === 1 ? "file" : "files"} checked. Every chat starts with about ${loaded.reduce((n, [, t]) => n + t, 0)} tokens of these instructions. The biggest:`];
  for (const [name, t] of loaded.slice(0, 5)) out.push(`  ${String(t).padStart(5)}  ${name}`);
  for (const [level, title] of LEVELS) {
    const rows = findings.filter((f) => f.level === level);
    if (rows.length) out.push('', `${title} (${rows.length})`, ...rows.map((f) => `  ${f.where}: ${f.text}`));
  }
  if (!findings.length) out.push('', 'Nothing to fix.');
  return out.join('\n');
}

function main() {
  const home = process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude');
  for (const flag of ['--project', '--compare']) {
    if (process.argv.includes(flag) && !fs.existsSync(valueOf(flag) ?? '')) {
      console.error(`${flag} needs a folder that exists.`);
      process.exitCode = 2;
      return;
    }
  }
  const project = valueOf('--project');
  const here = path.dirname(fs.realpathSync(fileURLToPath(import.meta.url)));
  const copy = valueOf('--compare') ?? path.resolve(here, '../../global');
  const settings = read(path.join(os.homedir(), '.claude.json'));
  const { files, findings: early } = project ? projectInventory(project) : { files: inventory(home), findings: [] };
  const findings = early.concat(check(files, {
    home,
    repo: !project && fs.existsSync(copy) ? copy : null,
    usage: settings ? JSON.parse(settings).skillUsage : {},
  }));
  console.log(process.argv.includes('--json') ? JSON.stringify({ loaded: alwaysLoaded(files), findings }, null, 2) : report(files, findings));
  process.exitCode = findings.some((f) => f.level === 'fix') ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
