---
name: setup
description: Merges the claude-kit rules into a project or a personal setup that already has its own, without overwriting anything. Use when someone wants to adopt the kit, install its rules, or update an earlier install.
---

# Set up claude-kit

The existing rules were written for a reason nobody may remember. So the kit adds, it does not replace, and nothing is written before the human has seen the plan.

The rules are in `rules/` at the root of the kit, two folders above this file.

## 1. Look

Find what is there: `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.claude/rules/`, `docs/`, for a personal setup `~/.claude/`. Note which topics are covered and where. Check that version control is clean.

## 2. Sort every kit rule

| Class | When | What happens |
|---|---|---|
| Adopt | nothing covers it yet | goes in |
| Keep theirs | theirs covers it well | nothing |
| Merge | each has something the other lacks | the missing part goes in next to theirs |
| Conflict | the two contradict each other | the human decides, both lines side by side |
| Skip | does not fit here, such as UI rules in a library | nothing, with the reason |

Unsure between merge and conflict: call it a conflict. A false one costs a glance, a silent contradiction makes every session worse.

## 3. Show the plan and wait

One table: kit rule, class, what would change. Nothing gets written before a clear yes, and conflicts need their own answer.

## 4. Apply

- **Personal setup:** copy the adopted files to `~/.claude/rules/`. Claude Code loads every file there by itself; `coding.md` waits until code is open.
- **Project:** copy them to `.claude/rules/`.
- **Merges** go into a marked block, so a later update can replace it without touching the rest:

```
<!-- claude-kit: rules/coding.md @ <commit> -->
...the added part...
<!-- /claude-kit -->
```

Name the commit, never "latest". In a repo that belongs to a team, leave the change uncommitted for review and never remove one of their rules; mention it instead.

## Updating

Compare the marked blocks and copied files with the kit at the commit they name, then with the current kit. Changed only in the kit: update. Changed here too: show both and ask.

Finish by running the `claude-doctor` skill, which finds rules that now say the same thing twice or contradict each other.
