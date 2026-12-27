# CLAUDE.md (example project template)

> The one file loaded every session - keep it lean and concrete. Orient the agent, then link out.
> Copy this, fill each block for your project, delete what doesn't apply.

Where things live: `AGENTS.md`.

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

## More detail
Name the file and when it matters. A plain path is read when needed; an `@path` import loads in every session.
- `docs/deploy.md` - before a deploy
- `docs/auth.md` - before touching login or permissions
