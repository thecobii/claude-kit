#!/usr/bin/env node
// Runs the add-skill check on every skill in this kit.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../skills/add-skill/skills.mjs';

const SKILLS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills');
// These two hold the dangerous patterns and examples they search for.
const CHECKERS = /^skills(\.test)?\.mjs:/;

for (const name of fs.readdirSync(SKILLS)) {
  const { stop } = check(path.join(SKILLS, name), SKILLS);
  const problems = name === 'add-skill' ? stop.filter((s) => !CHECKERS.test(s)) : stop;
  console.log(`${name}: ${problems.length ? problems.join('; ') : 'ok'}`);
  if (problems.length) process.exitCode = 1;
}
