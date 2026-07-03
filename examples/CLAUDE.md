# CLAUDE.md (example project template)

> The one file loaded every session - keep it lean and concrete. Orient the agent, then link out.
> Copy this, fill each block for your project, delete what doesn't apply.

**IMPORTANT: read `AGENTS.md` first** for the workspace map, then the rule slices below on demand.

## What this is
One or two lines: what the project does, its stack, who uses it.

## Commands

| Task    | Command         |
| ------- | --------------- |
| Install | `<your cmd>`    |
| Dev     | `<your cmd>`    |
| Test    | `<your cmd>`    |
| Lint    | `<your cmd>`    |
| Build   | `<your cmd>`    |

## Architecture
Where things live and how they fit - the map a newcomer needs:
- `src/<area>/` - what it holds
- `<entry point>` - boot/bootstrap
- data flows from X -> Y -> Z

## Never
- Commit secrets or `.env` files.
- Push to a protected branch without sign-off.
- Bypass hooks (`--no-verify`), or weaken/skip a test to go green.
- Edit generated files (list them) - regenerate instead.

## Gotchas
- The non-obvious traps: a service that must run first, a flaky test, an env var everything depends on.

## Rule slices (read on demand, don't load up front)
- @.claude-kit/rules/communication.md - terse replies, decisions-as-table, ETAs, writing style
- @.claude-kit/rules/coding.md - think-first, simplicity, surgical, DRY, minimal surface, visual proof
- @.claude-kit/rules/context.md - resume-ready docs + snapshot-when-large
- @.claude-kit/rules/values.md - privacy, quality bar, show-don't-tell, keep-VCS-current
- @.claude-kit/rules/security.md - secrets, prompt-injection, no exfil
- @.claude-kit/rules/workflow.md - act-vs-ask (Always/Ask/Never), git hygiene, verification
