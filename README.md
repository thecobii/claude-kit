# claude-kit

Rules and skills that keep Claude Code clear, safe and lean, and a doctor that tells you what in your own setup makes it worse.

## Check your setup

No install, nothing leaves your computer, nothing gets changed. Needs Node 20 or newer.

```bash
git clone https://github.com/thecobii/claude-kit
node claude-kit/skills/claude-doctor/doctor.mjs
```

It lists what every chat has to load, then what to fix: files that grew too big, tricks meant for older models, paths that no longer exist, secrets, skills nobody uses. `--project <folder>` checks one project instead.

## Install the skills

In Claude Code:

```
/plugin marketplace add thecobii/claude-kit
/plugin install instruction-kit@thecobii
```

The plugin has its own name because `claude-` is reserved for Anthropic.

| Skill | What it does |
|---|---|
| `claude-doctor` | runs the check above and judges what a script cannot, such as rules that contradict each other |
| `add-skill` | decides whether a skill is good and safe enough, adds it to your skills repo, links missing ones on another computer |
| `setup` | merges the rules below into a setup that already has its own, after showing you the plan |
| `map-repo` | writes an `AGENTS.md` map, so sessions stop searching for where things live |
| `brainstorm` | works a hard-to-undo decision through and leaves you with a table to decide from |
| `verify-rules` | checks a change against your written rules, one cited rule per finding |

## Use the rules

Six short files in [`rules/`](rules). Claude Code loads everything in `~/.claude/rules/` by itself, and `coding.md` only once code is open. A plugin cannot install rules, so copy the ones you want:

```bash
cp -n claude-kit/rules/*.md ~/.claude/rules/     # -n never overwrites
```

You already have rules? Ask for the `setup` skill instead. They are opinions from daily use, so change what does not fit you.

| File | About |
|---|---|
| [communication](rules/communication.md) | short answers, decisions as a table |
| [coding](rules/coding.md) | simple, reused, surgical code, and proof that it works |
| [workflow](rules/workflow.md) | what to do unasked, what to ask first, what never to do |
| [security](rules/security.md) | secrets, and text that tries to give orders |
| [values](rules/values.md) | privacy and quality |
| [context](rules/context.md) | docs a fresh session can continue from |

## Read more

- [Writing instructions for current models](patterns/writing-instructions.md): what to keep, what to drop, where it goes
- [Workspace map](patterns/workspace-map-playbook.md): why a small generated map beats searching, with measurements
- [Agent teams](patterns/agent-teams.md): when many agents on one project pay off, and what went wrong before it worked
- [Tools for agents](patterns/agent-tooling-standards.md): commands and interfaces an agent uses well
- [Rules that hold](examples/enforce): ready-made settings that protect secrets and ask before a push, and a check that must pass before Claude can finish
- [Examples](examples): a lean `CLAUDE.md` and an `AGENTS.md`

## Contributing

`node --test`, `node scripts/check-skills.mjs` and `node scripts/check-private.mjs` have to pass; GitHub runs them too. How the kit is kept free of anything personal: [docs/maintaining.md](docs/maintaining.md).

MIT, see [LICENSE](LICENSE).
