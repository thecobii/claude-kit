# Workspace map

One `AGENTS.md` at the root that says what exists and where, so a new session does not search for it again. The `map-repo` skill writes it, Claude Code loads it, and [this example](../examples/AGENTS.md) shows a finished one.

## Why

Without a map every session works out the same things: which service owns login, where the shared UI lives, which package manager a repo uses. That costs many searches and still misses things. A map written by hand gets old, and an old map is worse than none, because it is believed.

We gave four fresh agents the same 12 questions about where things live:

| Starting point | Tool calls | Tokens | Right answers |
|---|:---:|:---:|:---:|
| No map | 9 | 36.1k | about 10 of 12 |
| Hand-written map with gaps | 5 | 33.2k | about 9.5 of 12 |
| **Generated map** | **3** | **29.0k** | **12 of 12** |
| Generated map plus key paths per repo | 4 | 30.0k | 12 of 12 |

It is one small test, but the direction was clear: a third of the calls, no wrong answers, and more detail did not help.

## What goes in

- **Generated part:** what a scan can see, such as folders, purpose, version and package manager. It is rebuilt on every run, so it cannot drift. The purpose is the first plain line of each `README.md`, so make that line a good one.
- **Written part:** the few facts no scan can know, such as who owns login, where shared UI lives, how a deploy works and what is off limits. It stays between the HAND markers, and the script never touches it.

Keep the whole file near 1,000 tokens. It says what and where; the details stay in the docs it points to. Lists of functions or classes cost more than they save.

## Keeping it true

- Run `map-repo.sh --check` in CI or before a commit. It fails when the map is out of date.
- Run the script when a new repo is created. A missing new repo is the most common gap.
- Don't let a model write the generated part, and don't copy the map into every repo. One place gets updated, the copies do not.
- A search index or an extra server is too much for this. A file cannot be down.

## Getting it read

Claude Code reads `AGENTS.md` by itself since version 2.1.277, from the current folder and every folder above it. There is one trap: as soon as the project has a `CLAUDE.md`, only that one loads. Then add the line `@AGENTS.md` to it. A sentence such as "read `AGENTS.md` first" is often skipped.

You still have a `SessionStart` hook that prints the map? Remove it, or the map loads twice. `claude-doctor --project` tells you when a map does not load. Details: [Anthropic's docs](https://code.claude.com/docs/en/memory#agents-md).

## More than one repo

Run the script in the folder above several repos for a map of all of them, and inside one repo for its own map. In a repo that belongs to a team it lists only the folders you have committed to; `--full` lists all.

Once a fact is in the map, take it out of the skills and docs that repeated it and link to the map instead.
