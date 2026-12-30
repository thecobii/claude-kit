# Rules that hold

A line in `CLAUDE.md` is a request. These two files are not: Claude Code applies them itself, whatever the model thinks.

| File | Copy it to | What it does |
|---|---|---|
| `settings.json` | `.claude/settings.json` in your project | blocks reading secrets and force-pushing, asks before a push, `git reset --hard` or `git clean`, starts the finish check |
| `finish-check.mjs` | `.claude/hooks/finish-check.mjs` | sends Claude back to work while your check fails |

Already have a `settings.json`? Merge the lists instead of replacing the file. Change `npm test` to the command that proves your project works, and keep it under a minute or two, because it runs whenever Claude wants to finish after a change. No check yet? Leave out the `hooks` part.

For every project at once, put the `permissions` part into `~/.claude/settings.json`.

## What it does not stop

- **Scripts.** The rules cover Claude's file tools and commands such as `cat .env`. A script that opens the file itself still can. Only a [sandbox](https://code.claude.com/docs/en/sandboxing) or a container limits that.
- **Other spellings.** `git push *` does not match `git -C . push`. To protect a branch for real, protect it on the server.
- **A check that never passes.** After eight blocks in a row without any work in between, Claude Code lets the turn end.

Without anyone there to answer, an "ask" rule stops the run. Take the push rules out where Claude is meant to push on its own.

## Try it

Ask Claude to read `.env`: it gets refused. Break a test and ask for something small: it cannot finish until the test passes.
