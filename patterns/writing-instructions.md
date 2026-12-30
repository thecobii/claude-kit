# Writing instructions for current models

For `CLAUDE.md`, rule files, skills and agents. Most setups grow by adding a line after every mistake, and nobody removes one. Newer models follow text more literally, so old lines do more than waste space: they steer.

## What belongs in

Ask of every line whether Claude could know it without being told.

- **Keep** what only you know: who it is for, what good looks like, how your systems fit together, traps the code does not show, decisions and the reason behind them.
- **Drop** what it does anyway: "be thorough", "write clean code", "think step by step", "double-check your work".

A reason is worth its words. "Stage files by name here, `data/` holds private records" gets applied sensibly in cases you did not think of. "NEVER use git add -A" does not.

## What goes wrong

| In the file | What it does now | Instead |
|---|---|---|
| MUST, NEVER and CRITICAL on every other line | nothing stands out, and rules get applied where they don't fit | normal sentences, the reason next to the one that matters |
| "Fragments, drop articles, no filler" | replies become hard to read | "short, plain, full sentences, result first" |
| "Don't narrate" | silence during an hour of work | say when you want an update |
| A model name in a rule | wrong after the next release | "the same model or a stronger one" |
| Dated lessons in an agent file | thousands of words loaded for every small task | the rule in one line where it is needed, the story in the archive |
| "Always delegate", "the lead never writes code" | helpers for work that does not split | say when a helper pays off |
| Ten numbered steps for something that needs judgment | the steps get followed, the goal gets lost | the goal, the limits and how to check it |
| Two files with different answers | the model picks one, often the more careful one | one place, and the other links to it |

Exact steps are still right where only one order is safe: a migration, a release, a login flow.

## Where it goes

What loads all the time costs every session, so move things down this list as far as they can go:

1. `~/.claude/CLAUDE.md` and `~/.claude/rules/`: true for everything you do. A rule file with `paths:` waits until a matching file is open.
2. The project's `CLAUDE.md`: true for everything in this project. An `@path` import loads right away, a plain path only when Claude reads it.
3. A skill: needed for one kind of task. Only its description loads all the time.
4. A skill's `references/`: needed for some of those tasks.

What must never happen belongs in a permission rule, a hook or a test. Text is a request. [Ready-made ones](../examples/enforce) to copy.

## Keeping it healthy

Check after every new model and whenever Claude seems to have got worse. The `claude-doctor` skill finds what can be measured. For the rest, change one thing, try it on real tasks, and keep it only if they got better.
