# Changelog

## 2.1.0 - 30.12.2026

- **New:** `patterns/agent-teams.md`, what weeks of running several agents on one project taught.
- **New:** `examples/enforce/`, settings that block reading secrets and force-pushing and ask before a push, and a finish check that sends Claude back while your tests fail.
- **New:** `skills.mjs link <name> <name>` in `add-skill` links only the skills you name. Useful when some of them belong to one computer.
- **Changed:** `workflow.md` says how to work unattended, and that a mistake that came back needs a guard.
- **Changed:** the workspace map page is a fifth of its old length. It repeated itself and carried a second map script next to the one in `map-repo`.
- **New:** `claude-doctor --project` says when a `CLAUDE.md` keeps `AGENTS.md` from loading. It also knows the 25 KB limit of `MEMORY.md`.
- **Removed:** the `hooks/` folder. Claude Code reads `AGENTS.md` by itself now, so the hook loaded the map twice. **If you installed it, take it out of `hooks.SessionStart` in your settings.**
- **Fixed:** `claude-doctor --project` on a folder that does not exist said "Nothing to fix". It is an error now.
- **Fixed:** `map-repo.sh` wiped the text between the HAND markers on every run. It keeps it now, and a test makes sure.
- **Fixed:** `examples/AGENTS.md` looks like what the script writes, with the boundaries inside the HAND markers, where they survive a new run.

## 2.0.0 - 27.12.2026

Reworked for current Claude models.

- **New:** `claude-doctor` checks your own setup for bloat, old model tricks, dead paths, secrets and unused skills.
- **New:** `add-skill` checks whether a skill is good and safe enough, adds it to a shared repo and links missing skills on another computer.
- **New:** `patterns/writing-instructions.md`, what makes instructions work and what quietly makes Claude worse.
- **New:** the kit installs as a Claude Code plugin, `instruction-kit`. Skills are folders now and work as they are.
- **Changed:** rules are shorter and in plain sentences. Gone are the broken-grammar style, silence during long work, forced helper agents and the "clear the chat" routine, because current models do better without them.
- **Changed:** skills lost the `claude-kit-` prefix: `setup`, `brainstorm`, `map-repo`, `verify-rules`.
- **Fixed:** `map-repo.sh` no longer copies descriptions of your skills into `AGENTS.md`. It names matching skills on screen only, because the file gets committed.
- **Removed:** `claude-kit-audit` (now `claude-doctor`) and the boot-brief pattern (skills with `references/` do that job, loading only what a task needs).

The version is in `.claude-plugin/plugin.json`; the `VERSION` file is gone.
