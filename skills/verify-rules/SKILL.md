---
name: verify-rules
description: Checks a code change against the written house rules and cites the rule for every finding. Use when someone asks whether the rules were followed, or wants a strict check before merging. Not a bug review.
disable-model-invocation: true
argument-hint: "[path or --all] [--fix]"
---

# Verify the rules

Scope: the uncommitted change, else this branch against its base. `--all` means the whole project. $ARGUMENTS

Measure against `~/.claude/rules/`, `.claude/rules/` and the project's own `CLAUDE.md` and docs, nothing else. A finding that cannot name its rule is an opinion and stays out. Bugs belong in a code review.

Read the diff with the rule files open. The breaches a build never shows are the ones worth finding: a comment that repeats the code, everything piled into one file, the same helper written twice, generic UI restyled in one place, a visual change without a measurement.

Report `rule | file:line | what breaks it | fix`, worst first, and end with pass or the number of breaches. `--fix` applies the ones that cannot change behaviour and reports again. It never touches tests or anything visual.
